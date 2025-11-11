const testCompleteFlow = async () => {
  const baseUrl = 'http://localhost:3000';
  const nurseEmail = `nurse-${Date.now()}@hospital.com`;
  const nursePassword = 'NursePass123!';
  
  console.log('🏥 Testing Complete Hospital System Authentication Flow');
  console.log('================================================');
  
  try {
    // Test 1: Signup as Nurse
    console.log('\n1️⃣ Testing Nurse Signup...');
    const signupResponse = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: nurseEmail,
        password: nursePassword,
        name: 'Test Nurse',
        role: 'nurse',
        phone: '1234567890'
      }),
    });

    const signupData = await signupResponse.json();
    console.log('Signup Status:', signupResponse.status);
    
    if (signupResponse.ok) {
      console.log('✅ Nurse signup successful!');
      console.log('User ID:', signupData.user.id);
      console.log('Role:', signupData.user.role);
    } else {
      console.log('❌ Signup failed:', signupData.message);
      return;
    }

    // Wait for data to be saved
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 2: Login as Nurse
    console.log('\n2️⃣ Testing Nurse Login...');
    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: nurseEmail,
        password: nursePassword,
      }),
    });

    const loginData = await loginResponse.json();
    console.log('Login Status:', loginResponse.status);
    
    if (loginResponse.ok) {
      console.log('✅ Nurse login successful!');
      console.log('User Role:', loginData.user.role);
      console.log('Token received:', loginData.token ? 'Yes' : 'No');
      
      if (loginData.user.role === 'nurse') {
        console.log('✅ Role verification passed - will redirect to /dashboard/nurse');
      }
    } else {
      console.log('❌ Login failed:', loginData.error);
    }

    // Test 3: Check API endpoints
    console.log('\n3️⃣ Testing API Endpoints...');
    
    // Test users endpoint
    const usersResponse = await fetch(`${baseUrl}/api/users?role=patient`, {
      headers: { 'Authorization': `Bearer ${loginData.token}` }
    });
    console.log('Users API Status:', usersResponse.status);
    
    // Test sessions endpoint  
    const sessionsResponse = await fetch(`${baseUrl}/api/sessions`, {
      headers: { 'Authorization': `Bearer ${loginData.token}` }
    });
    console.log('Sessions API Status:', sessionsResponse.status);
    
    console.log('\n🎉 Authentication Flow Test Complete!');
    console.log('\n📋 Next Steps:');
    console.log('1. Set up Google Sheets columns as instructed');
    console.log('2. Visit http://localhost:3000/auth/login');
    console.log('3. Login as nurse to see the dashboard');
    console.log(`   Email: ${nurseEmail}`);
    console.log(`   Password: ${nursePassword}`);
    
  } catch (error) {
    console.error('❌ Test error:', error);
  }
};

testCompleteFlow();