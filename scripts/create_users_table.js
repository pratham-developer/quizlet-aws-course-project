// Usage: node scripts/create_users_table.js
const AWS = require('aws-sdk');
AWS.config.update({ region: process.env.AWS_REGION || 'ap-south-1' });
const ddb = new AWS.DynamoDB();

const TableName = process.env.USERS_TABLE || 'UsersTable';

async function main(){
  const params = {
    TableName,
    AttributeDefinitions: [
      { AttributeName: 'email', AttributeType: 'S' }
    ],
    KeySchema: [
      { AttributeName: 'email', KeyType: 'HASH' }
    ],
    BillingMode: 'PAY_PER_REQUEST'
  };
  try {
    await ddb.createTable(params).promise();
    console.log('Creating table', TableName);
    await ddb.waitFor('tableExists', { TableName }).promise();
    console.log('Created', TableName);
  } catch (e) {
    if (e.code === 'ResourceInUseException') {
      console.log('Table already exists:', TableName);
    } else {
      console.error(e);
      process.exit(1);
    }
  }
}

main();


