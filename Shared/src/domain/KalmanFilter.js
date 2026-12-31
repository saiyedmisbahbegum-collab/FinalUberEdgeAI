const METERS_PER_DEG_LAT = 111320;

export class KalmanFilter {
  constructor(options = {}) {
    this.maxAccuracyMeters = options.maxAccuracyMeters || 50;
    this.maxSpeedMps = options.maxSpeedMps || 55;
    this.resetTimeoutMs = options.resetTimeoutMs || 30000;
    this.reset();
  }

  // Reset all filter values to their initial state.
  reset() {
    this.initialized = false;

    // Reference GPS coordinates used for local metre conversion.
    this.referenceLatitude = 0;
    this.referenceLongitude = 0;

    // Estimated position in metres.
    this.eastPosition = 0;
    this.northPosition = 0;

    // Estimated velocity in metres per second.
    this.eastVelocity = 0;
    this.northVelocity = 0;

    // Position uncertainty (variance).
    this.eastPositionVariance = 25;
    this.northPositionVariance = 25;

    // Velocity uncertainty (variance).
    this.eastVelocityVariance = 10;
    this.northVelocityVariance = 10;

    // Timestamp of the last accepted GPS reading.
    this.lastTimestamp = 0;
  }

  // Convert GPS latitude/longitude into local east/north metres.
  convertLatLngToMeters(latitude, longitude) {
    const metersPerDegreeLongitude =
      METERS_PER_DEG_LAT *
      Math.cos((this.referenceLatitude * Math.PI) / 180);

    return {
      east:
        (longitude - this.referenceLongitude) * metersPerDegreeLongitude,
      north:
        (latitude - this.referenceLatitude) * METERS_PER_DEG_LAT,
    };
  }

  // Convert local east/north metres back into GPS coordinates.
  convertMetersToLatLng(eastMeters, northMeters) {
    const metersPerDegreeLongitude =
      METERS_PER_DEG_LAT *
      Math.cos((this.referenceLatitude * Math.PI) / 180);

    return {
      latitude:
        this.referenceLatitude + northMeters / METERS_PER_DEG_LAT,
      longitude:
        this.referenceLongitude + eastMeters / metersPerDegreeLongitude,
    };
  }

  // Initialize the filter using the first valid GPS reading.
  initializeFilter(rawFix, gpsAccuracyMeters, gpsTimestamp) {
    this.referenceLatitude = rawFix.latitude;
    this.referenceLongitude = rawFix.longitude;

    this.eastPosition = 0;
    this.northPosition = 0;

    this.eastVelocity = 0;
    this.northVelocity = 0;

    this.eastPositionVariance = gpsAccuracyMeters ** 2;
    this.northPositionVariance = gpsAccuracyMeters ** 2;

    this.eastVelocityVariance = 4;
    this.northVelocityVariance = 4;

    this.lastTimestamp = gpsTimestamp;
    this.initialized = true;

    return {
      accepted: true,
      latitude: rawFix.latitude,
      longitude: rawFix.longitude,
      speedMps: Math.max(0, rawFix.speed || 0),
      bearing: rawFix.heading || 0,
      accuracyM: gpsAccuracyMeters,
      timestamp: gpsTimestamp,
      filter: 'kalman_v2',
    };
  }

  // Predict the next position and its uncertainty.
  predictPosition(elapsedTimeSeconds, positionProcessNoise) {
    const predictedEastPosition =
      this.eastPosition + this.eastVelocity * elapsedTimeSeconds;

    const predictedNorthPosition =
      this.northPosition + this.northVelocity * elapsedTimeSeconds;

    const predictedEastVariance =
      this.eastPositionVariance +
      this.eastVelocityVariance * elapsedTimeSeconds ** 2 +
      positionProcessNoise;

    const predictedNorthVariance =
      this.northPositionVariance +
      this.northVelocityVariance * elapsedTimeSeconds ** 2 +
      positionProcessNoise;

    return {
      predictedEastPosition,
      predictedNorthPosition,
      predictedEastVariance,
      predictedNorthVariance,
    };
  }

  // Calculate the Kalman Gain for one direction.
  calculateKalmanGain(predictedVariance, gpsMeasurementVariance) {
    return (
      predictedVariance / (predictedVariance + gpsMeasurementVariance)
    );
  }

  // Update estimated velocity using the original 70/30 smoothing.
  updateVelocity(
    eastPositionDifference,
    northPositionDifference,
    elapsedTimeSeconds
  ) {
    this.eastVelocity =
      0.7 * this.eastVelocity +
      0.3 * (eastPositionDifference / elapsedTimeSeconds);

    this.northVelocity =
      0.7 * this.northVelocity +
      0.3 * (northPositionDifference / elapsedTimeSeconds);
  }

  // Update position and velocity uncertainty.
  updateUncertainty(
    eastKalmanGain,
    northKalmanGain,
    predictedEastVariance,
    predictedNorthVariance,
    velocityProcessNoise
  ) {
    this.eastPositionVariance =
      (1 - eastKalmanGain) * predictedEastVariance;

    this.northPositionVariance =
      (1 - northKalmanGain) * predictedNorthVariance;

    this.eastVelocityVariance = Math.min(
      25,
      this.eastVelocityVariance + velocityProcessNoise
    );

    this.northVelocityVariance = Math.min(
      25,
      this.northVelocityVariance + velocityProcessNoise
    );
  }

  // Calculate the current estimated speed.
  calculateSpeed() {
    return Math.hypot(this.eastVelocity, this.northVelocity);
  }

  // Calculate the direction of movement.
  calculateBearing(speedMps, rawHeading) {
    if (speedMps > 0.8) {
      return (
        ((Math.atan2(this.eastVelocity, this.northVelocity) * 180) /
          Math.PI +
          360) %
        360
      );
    }

    return rawHeading || 0;
  }

  // Main method: process one GPS reading.
  filter(rawFix) {
    const latitude = rawFix.latitude;
    const longitude = rawFix.longitude;

    const gpsAccuracyMeters =
      typeof rawFix.accuracy === 'number' && rawFix.accuracy > 0
        ? rawFix.accuracy
        : 10;

    const gpsTimestamp = rawFix.timestamp || Date.now();

    // Reject GPS readings with poor horizontal accuracy.
    if (gpsAccuracyMeters > this.maxAccuracyMeters) {
      return {
        accepted: false,
        reason: `accuracy_gt_${this.maxAccuracyMeters}m`,
        latitude,
        longitude,
        speedMps: 0,
        bearing: rawFix.heading || 0,
        accuracyM: gpsAccuracyMeters,
        timestamp: gpsTimestamp,
        filter: 'kalman_v2',
      };
    }

    // Restart the filter if GPS readings have a gap over 30 seconds.
    if (
      this.initialized &&
      gpsTimestamp - this.lastTimestamp > this.resetTimeoutMs
    ) {
      this.reset();
    }

    // First valid GPS reading initializes the filter.
    if (!this.initialized) {
      return this.initializeFilter(
        rawFix,
        gpsAccuracyMeters,
        gpsTimestamp
      );
    }

    // Calculate elapsed time in seconds.
    const elapsedTimeSeconds = Math.max(
      0.1,
      (gpsTimestamp - this.lastTimestamp) / 1000
    );

    // Convert the GPS measurement into local metres.
    const measuredPosition = this.convertLatLngToMeters(
      latitude,
      longitude
    );

    // Check whether the GPS movement implies an unrealistic speed.
    const eastPositionDifference =
      measuredPosition.east - this.eastPosition;

    const northPositionDifference =
      measuredPosition.north - this.northPosition;

    const impliedSpeedMetersPerSecond =
      Math.hypot(
        eastPositionDifference,
        northPositionDifference
      ) / elapsedTimeSeconds;

    if (impliedSpeedMetersPerSecond > this.maxSpeedMps) {
      return {
        accepted: false,
        reason: `implied_speed_gt_${this.maxSpeedMps}mps`,
        latitude,
        longitude,
        speedMps: impliedSpeedMetersPerSecond,
        bearing: rawFix.heading || 0,
        accuracyM: gpsAccuracyMeters,
        timestamp: gpsTimestamp,
        filter: 'kalman_v2',
      };
    }

    // Choose acceleration noise based on current estimated speed.
    const currentEstimatedSpeed = this.calculateSpeed();

    const accelerationNoiseStdDev =
      currentEstimatedSpeed > 15 ? 3.0 : 1.5;

    // Calculate process noise for position and velocity.
    const positionProcessNoise =
      0.25 *
      accelerationNoiseStdDev ** 2 *
      elapsedTimeSeconds ** 4;

    const velocityProcessNoise =
      accelerationNoiseStdDev ** 2 *
      elapsedTimeSeconds ** 2;

    // STEP 1: Predict the next position.
    const prediction = this.predictPosition(
      elapsedTimeSeconds,
      positionProcessNoise
    );

    // STEP 2: Calculate GPS measurement uncertainty.
    const gpsMeasurementVariance = gpsAccuracyMeters ** 2;

    // STEP 3: Calculate Kalman Gain for east and north.
    const eastKalmanGain = this.calculateKalmanGain(
      prediction.predictedEastVariance,
      gpsMeasurementVariance
    );

    const northKalmanGain = this.calculateKalmanGain(
      prediction.predictedNorthVariance,
      gpsMeasurementVariance
    );

    // STEP 4: Calculate the difference between GPS and prediction.
    const eastInnovation =
      measuredPosition.east - prediction.predictedEastPosition;

    const northInnovation =
      measuredPosition.north - prediction.predictedNorthPosition;

    // STEP 5: Correct the predicted position using GPS.
    this.eastPosition =
      prediction.predictedEastPosition +
      eastKalmanGain * eastInnovation;

    this.northPosition =
      prediction.predictedNorthPosition +
      northKalmanGain * northInnovation;

    // STEP 6: Update velocity using the original smoothing method.
    this.updateVelocity(
      eastInnovation,
      northInnovation,
      elapsedTimeSeconds
    );

    // STEP 7: Update uncertainty values.
    this.updateUncertainty(
      eastKalmanGain,
      northKalmanGain,
      prediction.predictedEastVariance,
      prediction.predictedNorthVariance,
      velocityProcessNoise
    );

    // Save timestamp after an accepted GPS reading.
    this.lastTimestamp = gpsTimestamp;

    // Convert the filtered position back to GPS coordinates.
    const smoothedCoordinates = this.convertMetersToLatLng(
      this.eastPosition,
      this.northPosition
    );

    const smoothedSpeed = this.calculateSpeed();

    const computedBearing = this.calculateBearing(
      smoothedSpeed,
      rawFix.heading
    );

    // Return the filtered GPS result.
    return {
      accepted: true,
      latitude: Number(
        smoothedCoordinates.latitude.toFixed(6)
      ),
      longitude: Number(
        smoothedCoordinates.longitude.toFixed(6)
      ),
      speedMps: Number(smoothedSpeed.toFixed(2)),
      bearing: Number(computedBearing.toFixed(1)),
      accuracyM: Number(
        Math.sqrt(this.eastPositionVariance).toFixed(1)
      ),
      timestamp: gpsTimestamp,
      filter: 'kalman_v2',
    };
  }
}

export default KalmanFilter;
