import {
  FaLaptopCode,
  FaDatabase,
  FaPenNib,
  FaAndroid,
  FaCogs,
  FaMobileAlt,
  FaPaintBrush,
  FaServer,
  FaCode,
  FaReact,
  FaStore,
  FaCashRegister,
  FaBoxes,
  FaGlobe,
  FaDesktop,
  FaLayerGroup,
  FaSlidersH,
} from "react-icons/fa";

// Maps the stored icon key string -> a react-icons component. The admin
// Services editor offers exactly these keys, so the two stay in sync.
export const iconMap = {
  FaLaptopCode,
  FaDatabase,
  FaPenNib,
  FaAndroid,
  FaCogs,
  FaMobileAlt,
  FaPaintBrush,
  FaServer,
  FaCode,
  FaReact,
  FaStore,
  FaCashRegister,
  FaBoxes,
  FaGlobe,
  FaDesktop,
  FaLayerGroup,
  FaSlidersH,
};

export const ICON_KEYS = Object.keys(iconMap);

export const ICON_OPTIONS = [
  { key: "FaStore", label: "Store · POS" },
  { key: "FaCashRegister", label: "Cash register · POS" },
  { key: "FaBoxes", label: "Boxes · Inventory" },
  { key: "FaGlobe", label: "Globe · Web" },
  { key: "FaDesktop", label: "Desktop · Desktop apps" },
  { key: "FaMobileAlt", label: "Mobile · Mobile apps" },
  { key: "FaLayerGroup", label: "Layer group · Custom systems" },
  { key: "FaSlidersH", label: "Sliders · UI/UX" },
  { key: "FaLaptopCode", label: "Laptop code · Software" },
  { key: "FaDatabase", label: "Database" },
  { key: "FaPenNib", label: "Pen nib · Design" },
  { key: "FaAndroid", label: "Android" },
  { key: "FaCogs", label: "Cogs · Systems" },
  { key: "FaPaintBrush", label: "Paint brush · Design" },
  { key: "FaServer", label: "Server · Backend" },
  { key: "FaCode", label: "Code" },
  { key: "FaReact", label: "React" },
];

export const renderServiceIcon = (key) => {
  const Icon = iconMap[key] || FaCogs;
  return <Icon />;
};
