const testAuth = async () => {
  const baseUrl = 'http://localhost:3000';
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';
  
  console.log('Testing complete authentication flow...');
  console.log('Test email:', testEmail);
  console.log('Test password:', testPassword);
  
  try {
    // Test Signup
    console.log('\n--- Testing Signup ---');
    const signupResponse = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
        name: 'Test User',
        role: 'patient'
      }),
    });

    const signupData = await signupResponse.json();
    console.log('Signup Response Status:', signupResponse.status);
    console.log('Signup Response:', signupData);

    if (signupResponse.ok) {
      console.log('✅ Signup successful!');
      
      // Wait a moment for data to be saved
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Test Login
      console.log('\n--- Testing Login ---');
      const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: testEmail,
          password: testPassword,
        }),
      });

      const loginData = await loginResponse.json();
      console.log('Login Response Status:', loginResponse.status);
      console.log('Login Response:', loginData);

      if (loginResponse.ok) {
        console.log('✅ Login successful! Password retrieval and verification working!');
      } else {
        console.log('❌ Login failed:', loginData.message);
      }
    } else {
      console.log('❌ Signup failed:', signupData.message);
    }
    
  } catch (error) {
    console.error('Test error:', error);
  }
};

testAuth();