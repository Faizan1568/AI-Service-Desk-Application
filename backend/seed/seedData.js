import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import path from 'path';
import connectDB from '../config/db.js';
import Incident from '../models/Incident.js';
import KnowledgeArticle from '../models/KnowledgeArticle.js';

dotenv.config();

// 📚 Knowledge base articles — common IT support scenarios
const knowledgeArticles = [
  {
    title: '🔐 Password Reset Procedure',
    category: 'Access',
    tags: ['password', 'login', 'account', 'reset'],
    content:
      'To reset a user password: 1) Verify user identity via employee ID or security questions. 2) Navigate to Active Directory Users & Computers. 3) Right-click user → Reset Password. 4) Set temporary password and check "User must change password at next logon". 5) Communicate temporary password securely via phone, never email. 6) Confirm user can log in with new password.',
  },
  {
    title: '🌐 VPN Connection Troubleshooting',
    category: 'Network',
    tags: ['vpn', 'remote', 'connection', 'network'],
    content:
      'Common VPN fixes: 1) Verify internet connectivity. 2) Restart VPN client application. 3) Check VPN credentials haven\'t expired. 4) Disable conflicting firewall/antivirus temporarily. 5) Try alternate VPN server endpoint. 6) Update VPN client to latest version. 7) Clear VPN cache: delete .ovpn config and re-import. 8) For split-tunnel issues, verify corporate DNS settings.',
  },
  {
    title: '📧 Outlook Email Not Syncing',
    category: 'Email',
    tags: ['outlook', 'email', 'sync', 'exchange'],
    content:
      'Outlook sync troubleshooting: 1) Check internet connection and Exchange server status. 2) Send/Receive → Update Folder. 3) File → Account Settings → Repair account. 4) Disable cached Exchange mode temporarily. 5) Create new Outlook profile. 6) Run inbox repair tool (scanpst.exe). 7) Verify mailbox quota not exceeded. 8) Check for Outlook updates.',
  },
  {
    title: '💻 Blue Screen of Death (BSOD) Recovery',
    category: 'Hardware',
    tags: ['bsod', 'crash', 'blue screen', 'hardware'],
    content:
      'BSOD resolution steps: 1) Note stop error code (e.g., MEMORY_MANAGEMENT). 2) Boot into Safe Mode. 3) Run Windows Memory Diagnostic. 4) Update or roll back recent driver changes. 5) Check Event Viewer for crash details. 6) Run sfc /scannow for system file repair. 7) Check RAM with memtest86. 8) If persistent, backup data and consider OS reinstall.',
  },
  {
    title: '🖨️ Printer Not Responding',
    category: 'Hardware',
    tags: ['printer', 'print', 'hardware', 'offline'],
    content:
      'Printer troubleshooting: 1) Verify printer is powered on and connected (USB/Network). 2) Check print queue for stuck jobs — cancel all. 3) Set printer as default. 4) Remove and re-add printer. 5) Update printer drivers from manufacturer site. 6) Restart Print Spooler service. 7) For network printers, verify IP address and ping test. 8) Clear printer cache and power cycle.',
  },
  {
    title: '☁️ Microsoft Teams Audio/Video Issues',
    category: 'Software',
    tags: ['teams', 'audio', 'video', 'meeting'],
    content:
      'Teams AV fixes: 1) Check device permissions in Windows Settings → Privacy. 2) In Teams → Settings → Devices, select correct mic/camera/speaker. 3) Test call with "Make a test call" feature. 4) Update Teams to latest version. 5) Clear Teams cache (%appdata%\\Microsoft\\Teams). 6) Disable GPU hardware acceleration in Teams settings. 7) Restart Teams or reinstall if issues persist.',
  },
  {
    title: '🔒 Account Locked Out Recovery',
    category: 'Access',
    tags: ['locked', 'account', 'login', 'active directory'],
    content:
      'Account lockout resolution: 1) Verify lockout in Active Directory (accountLocked attribute). 2) Unlock account in AD Users & Computers. 3) Check for stale credentials on mapped drives, mobile devices, scheduled tasks. 4) Review lockout events in Security Event Log (Event ID 4740). 5) Reset password if compromised. 6) Advise user to update saved passwords on all devices.',
  },
  {
    title: '🐌 Slow Computer Performance',
    category: 'Hardware',
    tags: ['slow', 'performance', 'cpu', 'memory'],
    content:
      'Performance optimization: 1) Check Task Manager for high CPU/memory processes. 2) Disable unnecessary startup programs. 3) Run disk cleanup and defragmentation. 4) Check available disk space (minimum 15% free). 5) Scan for malware with Windows Defender. 6) Update Windows and drivers. 7) Consider RAM upgrade if consistently above 85% usage. 8) Replace HDD with SSD for significant improvement.',
  },
];

// 🎫 Sample incidents inspired by mindweave/help-desk-tickets dataset
const sampleIncidents = [
  {
    title: 'Cannot connect to VPN from home office',
    description:
      'User reports VPN client shows "Connection timed out" when trying to connect from home. Was working fine yesterday. Using Cisco AnyConnect on Windows 11. Internet works for other applications.',
    reporter: 'John Smith',
    status: 'open',
    priority: 'high',
    category: 'Network',
  },
  {
    title: 'Outlook keeps asking for password repeatedly',
    description:
      'Every time I open Outlook it prompts for my password. I enter the correct password but it keeps asking again. Started happening after the weekend Windows update.',
    reporter: 'Sarah Johnson',
    status: 'open',
    priority: 'medium',
    category: 'Email',
  },
  {
    title: 'Laptop showing blue screen after login',
    description:
      'Employee laptop crashes with blue screen (MEMORY_MANAGEMENT error) approximately 2 minutes after logging in. Happens consistently. Laptop model: Dell Latitude 5520, Windows 10.',
    reporter: 'Mike Chen',
    status: 'in_progress',
    priority: 'critical',
    category: 'Hardware',
  },
  {
    title: 'Printer on 3rd floor showing offline status',
    description:
      'HP LaserJet on 3rd floor (IP: 192.168.1.45) shows as offline for all users. Was working this morning. Other floor printers work fine.',
    reporter: 'Lisa Park',
    status: 'open',
    priority: 'medium',
    category: 'Hardware',
  },
  {
    title: 'Account locked after multiple login attempts',
    description:
      'User locked out of domain account after entering wrong password 5 times. Needs urgent access for client presentation in 1 hour.',
    reporter: 'David Wilson',
    status: 'open',
    priority: 'high',
    category: 'Access',
  },
  {
    title: 'Teams meeting - no audio heard by participants',
    description:
      'During Teams meetings, other participants cannot hear me although I can hear them. Microphone works in other apps like Zoom. Using USB headset.',
    reporter: 'Emma Davis',
    status: 'open',
    priority: 'medium',
    category: 'Software',
  },
  {
    title: 'Computer extremely slow - takes 10 min to boot',
    description:
      'Work laptop has become very slow over the past week. Boot time increased from 2 minutes to over 10 minutes. Applications freeze frequently. Disk usage shows 100% in Task Manager.',
    reporter: 'Robert Brown',
    status: 'open',
    priority: 'high',
    category: 'Hardware',
  },
  {
    title: 'Forgot password - need reset for SAP access',
    description:
      'Employee forgot SAP portal password. Last changed 90 days ago. Needs access to submit expense reports by end of day.',
    reporter: 'Anna Martinez',
    status: 'resolved',
    priority: 'medium',
    category: 'Access',
    resolution: {
      summary: 'Password reset completed via Active Directory. User confirmed SAP access restored.',
      steps: [
        'Verified identity via employee badge number',
        'Reset password in Active Directory',
        'User changed password on first login',
        'Confirmed SAP portal access',
      ],
      resolvedBy: 'Support Engineer',
      resolvedAt: new Date(),
    },
  },
];

async function seedDatabase(clearExisting = false) {
  if (clearExisting) {
    await Incident.deleteMany({});
    await KnowledgeArticle.deleteMany({});
  } else {
    const existing = await Incident.countDocuments();
    if (existing > 0) return false;
  }

  console.log('🌱 Seeding database...');

  const articles = await KnowledgeArticle.insertMany(knowledgeArticles);
  console.log(`📚 Created ${articles.length} knowledge articles`);

  const incidents = await Incident.insertMany(sampleIncidents);
  console.log(`🎫 Created ${incidents.length} sample incidents`);

  console.log('✅ Seeding complete!');
  return true;
}

export { seedDatabase, knowledgeArticles, sampleIncidents };

async function seed() {
  await connectDB();
  await seedDatabase(true);
  await mongoose.disconnect();
  process.exit(0);
}

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectRun) {
  seed().catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  });
}
