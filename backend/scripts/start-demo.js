const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

const envPath = path.join(__dirname, '..', '..', '.local', '.env');
dotenv.config({ path: envPath });

const User = require('../models/User');
const Listing = require('../models/Listing');

function validateDemoEnvironment(environment = process.env) {
  if (environment.NODE_ENV && environment.NODE_ENV !== 'development') {
    throw new Error('The demo server can only run with NODE_ENV=development.');
  }

  const campusEmailDomain = environment.CAMPUS_EMAIL_DOMAIN || 'chitkara.edu.in';
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(campusEmailDomain)) {
    throw new Error('CAMPUS_EMAIL_DOMAIN must be a valid domain.');
  }

  const port = Number(environment.PORT || 3101);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port number.');
  }

  return {
    campusEmailDomain: campusEmailDomain.toLowerCase(),
    campusName: environment.CAMPUS_NAME?.trim() || 'Saanjha Demo Campus',
    port
  };
}

function ensurePortAvailable(port) {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        reject(new Error(`Port ${port} is already in use. Stop the other backend before starting the demo.`));
        return;
      }
      reject(error);
    });
    probe.listen(port, '127.0.0.1', () => {
      probe.close((error) => error ? reject(error) : resolve());
    });
  });
}

async function seedDemoData(password, campusEmailDomain, campusName) {
  const demoUsers = [
    { key: 'seller', name: 'Demo Seller', role: 'student' },
    { key: 'buyer', name: 'Demo Buyer', role: 'student' },
    { key: 'admin', name: 'Demo Admin', role: 'admin' }
  ];
  const users = {};

  for (const demoUser of demoUsers) {
    users[demoUser.key] = await User.create({
      name: demoUser.name,
      email: `demo-${demoUser.key}@${campusEmailDomain}`,
      password,
      role: demoUser.role,
      college: campusName,
      studentId: `SAANJHA-DEMO-${demoUser.key.toUpperCase()}`
    });
  }

  const approvedAt = new Date();
  const image = (name) => `/demo-images/${name}.svg`;
  const listings = [
    {
      title: 'Campus commuter bicycle',
      description: 'A dependable bicycle for getting around campus. Brakes and tyres are in good working condition.',
      category: 'cycles',
      condition: 'good',
      price: 2400,
      pickupPoint: 'Main campus gate',
      image: 'bicycle'
    },
    {
      title: 'Engineering mathematics textbook',
      description: 'A useful reference for the current semester. A few notes are written in the margins.',
      category: 'books',
      condition: 'good',
      price: 250,
      pickupPoint: 'Central library entrance',
      image: 'textbook'
    },
    {
      title: 'Calculus notes — free',
      description: 'Clean, organized revision notes. Free for another student who can use them.',
      category: 'books',
      condition: 'like-new',
      price: 0,
      pickupPoint: 'Academic block',
      image: 'notes'
    },
    {
      title: 'Wireless study headphones',
      description: 'Comfortable headphones with working audio and a charging cable.',
      category: 'electronics',
      condition: 'good',
      price: 800,
      pickupPoint: 'Student centre',
      image: 'headphones'
    },
    {
      title: 'Adjustable desk lamp',
      description: 'Compact lamp with adjustable neck, suitable for a hostel desk.',
      category: 'accessories',
      condition: 'like-new',
      price: 300,
      pickupPoint: 'Hostel reception',
      image: 'lamp'
    },
    {
      title: 'Everyday campus backpack',
      description: 'Roomy backpack with padded laptop sleeve and working zippers.',
      category: 'accessories',
      condition: 'good',
      price: 500,
      pickupPoint: 'Student centre',
      image: 'backpack'
    }
  ];

  await Listing.insertMany(listings.map((listing) => ({
    title: listing.title,
    description: listing.description,
    category: listing.category,
    condition: listing.condition,
    price: listing.price,
    pickupPoint: listing.pickupPoint,
    images: [image(listing.image), image('campus-kit')],
    seller: users.seller._id,
    status: 'approved',
    approvedBy: users.admin._id,
    approvedAt,
    tags: ['demo']
  })));

  return {
    emails: demoUsers.map((demoUser) => `demo-${demoUser.key}@${campusEmailDomain}`)
  };
}

async function startDemo() {
  const config = validateDemoEnvironment();
  await ensurePortAvailable(config.port);

  let memoryServer;
  let child;
  let shuttingDown = false;

  async function cleanup(exitCode) {
    if (shuttingDown) return;
    shuttingDown = true;
    await mongoose.disconnect();
    if (memoryServer) await memoryServer.stop();
    process.exitCode = exitCode;
  }

  try {
    memoryServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    const mongoUri = memoryServer.getUri('saanjha_demo');
    await mongoose.connect(mongoUri);

    const demoPassword = crypto.randomBytes(18).toString('hex');
    const demoAccounts = await seedDemoData(
      demoPassword,
      config.campusEmailDomain,
      config.campusName
    );
    await mongoose.disconnect();

    const childEnvironment = {
      ...process.env,
      NODE_ENV: 'development',
      PORT: String(config.port),
      MONGODB_URI: mongoUri,
      JWT_SECRET: crypto.randomBytes(32).toString('hex'),
      SMTP_HOST: '',
      SMTP_PORT: '',
      SMTP_USER: '',
      SMTP_PASS: '',
      SMTP_SERVICE: '',
      SMTP_FROM: '',
      OTP_FROM: ''
    };

    console.log('\nSaanjha demo is isolated in a temporary in-memory database.');
    console.log('No normal or production database is read or changed.');
    console.log(`Backend: http://127.0.0.1:${config.port}`);
    console.log('Demo accounts (shared random password for this run):');
    demoAccounts.emails.forEach((email) => console.log(`  ${email}`));
    console.log(`  Password: ${demoPassword}`);
    console.log('Student OTP codes will be printed here when they sign in.');
    console.log('Press Ctrl+C to stop the demo and discard its data.\n');

    child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
      env: childEnvironment,
      stdio: 'inherit'
    });

    child.once('error', (error) => {
      console.error(`Could not start the demo backend: ${error.message}`);
      void cleanup(1);
    });
    child.once('exit', (code) => {
      void cleanup(code || 0);
    });

    process.once('SIGINT', () => {
      if (child && child.exitCode === null) {
        child.kill('SIGINT');
      } else {
        void cleanup(0);
      }
    });
    process.once('SIGTERM', () => {
      if (child && child.exitCode === null) {
        child.kill('SIGTERM');
      } else {
        void cleanup(0);
      }
    });
  } catch (error) {
    console.error(`Could not prepare the isolated demo: ${error.message}`);
    await cleanup(1);
  }
}

if (require.main === module) {
  startDemo();
}

module.exports = { validateDemoEnvironment };
