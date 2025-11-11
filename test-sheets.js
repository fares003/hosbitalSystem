import { db } from './src/lib/google-sheets';

async function testGoogleSheets() {
  console.log('Testing Google Sheets integration...');
  
  try {
    // Test creating a user
    const testUser = {
      name: 'Test User',
      email: 'test@test.com',
      password: 'hashedpassword',
      role: 'patient',
    };
    
    console.log('Creating test user...');
    const user = await db.createUser(testUser);
    console.log('User created:', user);
    
    // Test getting user
    console.log('Getting user by email...');
    const retrievedUser = await db.getUserByEmail('test@test.com');
    console.log('Retrieved user:', retrievedUser);
    
  } catch (error) {
    console.error('Error testing Google Sheets:', error);
  }
}

testGoogleSheets();