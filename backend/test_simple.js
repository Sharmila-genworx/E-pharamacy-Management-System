const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/medicines',
  method: 'GET'
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  console.log(`Headers: ${JSON.stringify(res.headers)}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const medicines = JSON.parse(data);
      console.log('✅ API is working!');
      console.log(`Found ${medicines.medicines.length} medicines`);
      console.log('Sample medicine:', medicines.medicines[0]);
    } catch (error) {
      console.log('❌ Error parsing response:', error);
      console.log('Raw response:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request failed:', error.message);
});

req.end(); 