import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

export default class MenuItemModel {
  constructor({ id, label, Icon, path, badge = null, roles = [] }) {
    this.id = id;
    this.label = label;
    this.Icon = Icon;
    this.path = path;
    this.badge = badge; // Optional count badge (e.g., pending drivers or open tickets)
    this.roles = roles; // Optional role-based access control
  }
}

export const SIDEBAR_MENU_ITEMS = [
  new MenuItemModel({
    id: 'dashboard',
    label: 'Dashboard',
    Icon: DashboardOutlinedIcon,
    path: '/Dashboard',
  }),
  new MenuItemModel({
    id: 'drivers',
    label: 'Driver Management',
    Icon: DirectionsCarOutlinedIcon,
    path: '/DriverManagement',
  }),
  new MenuItemModel({
    id: 'rides',
    label: 'Ride Monitoring',
    Icon: RouteOutlinedIcon,
    path: '/RideMonitoring',
  }),
  new MenuItemModel({
    id: 'payments',
    label: 'Payments & Earnings',
    Icon: PaymentsOutlinedIcon,
    path: '/Payments',
  }),
  new MenuItemModel({
    id: 'support',
    label: 'Support Tickets',
    Icon: SupportAgentOutlinedIcon,
    path: '/Support',
  }),
  new MenuItemModel({
    id: 'settings',
    label: 'Admin Settings',
    Icon: SettingsOutlinedIcon,
    path: '/Settings',
  }),
];
