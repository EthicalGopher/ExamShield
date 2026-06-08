const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src', 'pages', 'admin');
const layoutPath = path.join(__dirname, 'src', 'layout');

// Map of Material Symbol names to Lucide React component names
const iconMap = {
  'dashboard': 'LayoutDashboard',
  'assignment': 'FileText',
  'school': 'GraduationCap',
  'corporate_fare': 'Building2',
  'local_shipping': 'Truck',
  'policy': 'ShieldAlert',
  'history': 'History',
  'analytics': 'BarChart3',
  'settings': 'Settings',
  'menu': 'Menu',
  'search': 'Search',
  'notifications': 'Bell',
  'security': 'Shield',
  'warning': 'AlertTriangle',
  'logout': 'LogOut',
  'arrow_back': 'ArrowLeft',
  'info': 'Info',
  'account_tree': 'Network',
  'add': 'Plus',
  'group_add': 'UserPlus',
  'person': 'User',
  'visibility': 'Eye',
  'content_copy': 'Copy',
  'inventory_2': 'Archive',
  'check': 'Check',
  'close': 'X',
  'edit_note': 'FileEdit',
  'tag': 'Hash',
  'calendar_month': 'Calendar',
  'verified_user': 'ShieldCheck',
  'domain': 'Building',
  'check_circle': 'CheckCircle2',
  'print': 'Printer',
  'pending_actions': 'Clock',
  'add_location_alt': 'MapPinPlus',
  'receipt_long': 'Receipt',
  'timer': 'Timer',
  'print_disabled': 'PrinterOff',
  'monitoring': 'Activity',
  'donut_large': 'PieChart',
  'hub': 'Share2',
  'notifications_active': 'BellRing',
  'filter_list': 'Filter',
  'linear_scale': 'SlidersHorizontal',
  'location_city': 'Building',
  'hourglass_top': 'Hourglass',
  'download': 'Download',
  'pause_circle': 'PauseCircle',
  'lock_person': 'UserX',
  'rocket_launch': 'Rocket',
  'upload_file': 'FileUp',
  'document_scanner': 'ScanText',
  'folder_open': 'FolderOpen',
  'play_arrow': 'Play',
  'memory': 'Cpu',
  'center_focus_strong': 'Focus',
  'trending_up': 'TrendingUp',
  'fingerprint': 'Fingerprint',
  'water_drop': 'Droplet',
  'route': 'Route',
  'plagiarism': 'FileSearch',
  'flag': 'Flag',
  'data_usage': 'PieChart',
  'edit': 'Edit2',
  'publish': 'UploadCloud',
  'architecture': 'PenTool',
  'cell_tower': 'RadioTower',
  'smart_toy': 'Bot',
  'groups': 'Users',
  'verified': 'BadgeCheck',
  'outgoing_mail': 'MailPlus',
  'library_add_check': 'ListChecks',
  'person_add': 'UserPlus',
  'description': 'FileText',
  'delete': 'Trash2',
  'group': 'Users',
  'drag_indicator': 'GripVertical',
  'calendar_today': 'Calendar',
  'construction': 'Construction'
};

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let iconsUsed = new Set();
  
  // Find all <span className="material-symbols-outlined...">icon_name</span>
  const regex = /<span[^>]*material-symbols-outlined[^>]*>(\s*)([a-z0-9_]+)(\s*)<\/span>/g;
  
  let match;
  let newContent = content;
  
  while ((match = regex.exec(content)) !== null) {
    const fullMatch = match[0];
    const preSpace = match[1];
    const iconName = match[2];
    const postSpace = match[3];
    
    // Extract className if present to keep other classes
    const classMatch = fullMatch.match(/className="([^"]*)"/);
    let classes = "";
    if (classMatch) {
      // Remove 'material-symbols-outlined' from classes
      classes = classMatch[1].replace('material-symbols-outlined', '').trim();
      // Also remove any text-size or specific icon-font styling that might conflict with SVGs
      classes = classes.replace(/text-\[\d+px\]/g, '').replace(/text-(sm|md|lg|xl|2xl|3xl|4xl)/g, '').trim();
    }
    
    const lucideIcon = iconMap[iconName];
    if (lucideIcon) {
      iconsUsed.add(lucideIcon);
      const classNameProp = classes ? ` className="${classes}"` : '';
      const replacement = `<${lucideIcon}${classNameProp} size={18} />`;
      newContent = newContent.replace(fullMatch, replacement);
    } else {
      console.warn(`WARNING: No mapping found for icon '${iconName}' in ${filePath}`);
    }
  }

  // Also look for exact string matches in objects like NAV_ITEMS: { icon: "dashboard" }
  Object.keys(iconMap).forEach(materialName => {
      const iconRegex = new RegExp(`icon:\\s*"${materialName}"`, 'g');
      if (iconRegex.test(newContent)) {
          iconsUsed.add(iconMap[materialName]);
          newContent = newContent.replace(iconRegex, `icon: <${iconMap[materialName]} size={18} />`);
      }
  });

  if (iconsUsed.size > 0) {
    // Check if lucide-react is already imported
    if (newContent.includes('lucide-react')) {
       // Too complex to parse existing import easily in simple script, just append for now 
       // but we'll try a basic approach:
       const importMatch = newContent.match(/import\s+{([^}]+)}\s+from\s+['"]lucide-react['"]/);
       if (importMatch) {
           const existingIcons = importMatch[1].split(',').map(s => s.trim());
           iconsUsed.forEach(i => { if (!existingIcons.includes(i)) existingIcons.push(i) });
           newContent = newContent.replace(importMatch[0], `import { ${existingIcons.join(', ')} } from "lucide-react"`);
       }
    } else {
       const imports = Array.from(iconsUsed).join(', ');
       // Insert after React import or at top
       if (newContent.includes('import React')) {
           newContent = newContent.replace(/import React[^;]+;/, match => `${match}\nimport { ${imports} } from "lucide-react";`);
       } else {
           newContent = `import { ${imports} } from "lucide-react";\n` + newContent;
       }
    }
    
    fs.writeFileSync(filePath, newContent);
    console.log(`Updated ${filePath} with icons: ${Array.from(iconsUsed).join(', ')}`);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      processFile(fullPath);
    }
  }
}

walkDir(directoryPath);
walkDir(layoutPath);
