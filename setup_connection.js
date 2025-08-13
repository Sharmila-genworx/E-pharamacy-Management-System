#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

console.log('🔗 E-Pharmacy Frontend-Backend Connection Setup');
console.log('================================================\n');

// Check if required files exist
function checkFiles() {
  console.log('📁 Checking project structure...');
  
  const requiredFiles = [
    'backend/app.js',
    'backend/src/config/db.js',
    'e-pharama/angular.json',
    'e-pharama/proxy.conf.json',
    'e-pharama/src/app/services/auth.service.ts'
  ];
  
  let allFilesExist = true;
  
  requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file}`);
    } else {
      console.log(`❌ ${file} - Missing`);
      allFilesExist = false;
    }
  });
  
  return allFilesExist;
}

// Check if ports are available
function checkPorts() {
  console.log('\n🔌 Checking port availability...');
  
  const ports = [3000, 4200];
  
  ports.forEach(port => {
    exec(`netstat -an | grep :${port}`, (error, stdout) => {
      if (stdout) {
        console.log(`⚠️  Port ${port} is in use`);
      } else {
        console.log(`✅ Port ${port} is available`);
      }
    });
  });
}

// Check environment setup
function checkEnvironment() {
  console.log('\n⚙️  Checking environment setup...');
  
  if (fs.existsSync('backend/.env')) {
    console.log('✅ Backend .env file exists');
  } else {
    console.log('❌ Backend .env file missing - Create it with database credentials');
  }
  
  if (fs.existsSync('e-pharama/proxy.conf.json')) {
    console.log('✅ Frontend proxy configuration exists');
  } else {
    console.log('❌ Frontend proxy configuration missing');
  }
}

// Generate setup commands
function generateCommands() {
  console.log('\n🚀 Setup Commands:');
  console.log('==================');
  
  console.log('\n1. Backend Setup:');
  console.log('   cd backend');
  console.log('   npm install');
  console.log('   # Create .env file with database credentials');
  console.log('   node app.js');
  
  console.log('\n2. Frontend Setup:');
  console.log('   cd e-pharama');
  console.log('   npm install');
  console.log('   ng serve');
  
  console.log('\n3. Database Setup:');
  console.log('   mysql -u root -p < backend/setup_database.sql');
  
  console.log('\n4. Test Connection:');
  console.log('   curl http://localhost:3000/');
  console.log('   curl http://localhost:3000/api/medicines');
}

// Main execution
function main() {
  const filesOk = checkFiles();
  checkPorts();
  checkEnvironment();
  generateCommands();
  
  console.log('\n📋 Next Steps:');
  console.log('==============');
  console.log('1. Set up your MySQL database');
  console.log('2. Create backend .env file with database credentials');
  console.log('3. Start backend server (port 3000)');
  console.log('4. Start frontend server (port 4200)');
  console.log('5. Test the connection using the provided commands');
  console.log('6. Check the BACKEND_FRONTEND_CONNECTION_GUIDE.md for detailed instructions');
  
  if (!filesOk) {
    console.log('\n⚠️  Some required files are missing. Please check the project structure.');
  } else {
    console.log('\n✅ All required files are present. You can proceed with the setup.');
  }
}

// Run the setup
main(); 