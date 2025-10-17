const AWS = require('aws-sdk');
const bcrypt = require('bcryptjs');

const docClient = new AWS.DynamoDB.DocumentClient({ region: process.env.AWS_REGION || 'ap-south-1' });

const USERS_TABLE = process.env.USERS_TABLE || 'UsersTable';

async function getUserByEmail(email){
  const params = { TableName: USERS_TABLE, Key: { email } };
  const data = await docClient.get(params).promise();
  return data.Item || null;
}

async function registerUser({ name, email, password, role='user' }){
  const existing = await getUserByEmail(email);
  if (existing) throw new Error('User already exists');
  const passwordHash = await bcrypt.hash(password, 10);
  const item = { email, name, passwordHash, role, created_at: Date.now() };
  await docClient.put({ TableName: USERS_TABLE, Item: item }).promise();
  return { email, name, role };
}

async function verifyUser(email, password){
  const user = await getUserByEmail(email);
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash || '');
  if (!ok) return null;
  return { email: user.email, name: user.name, role: user.role };
}

module.exports = { getUserByEmail, registerUser, verifyUser };


