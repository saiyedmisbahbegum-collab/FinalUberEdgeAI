import { useColorScheme } from 'react-native';
import { Colors } from './color'; // adjust path if needed

export function theme() {
  const isDarkMode = useColorScheme() === 'dark';
  const theme = isDarkMode ? Colors.dark : Colors.light;

  const images = {
    SplashScreenImage: isDarkMode
      ? require('../assets/splash/splash_screen_dark.png')
      : require('../assets/splash/splash_screen_light.png'), 
    logoImage: isDarkMode
      ? require('../assets/logo/logo_round_dark.png')
      : require('../assets/logo/logo_round_light.png'),     
  };

  return { isDarkMode, theme, images };
}