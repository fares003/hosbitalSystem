const testData = {
  name: "Test User",
  email: "testuser@test.com",
  password: "password123",
  confirmPassword: "password123",
  role: "patient",
  phone: "1234567890"
};

fetch('http://localhost:3000/api/auth/signup', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(testData)
})
.then(response => response.json())
.then(data => {
  console.log('Response:', data);
})
.catch(error => {
  console.error('Error:', error);
});

console.log('Test signup request sent...');