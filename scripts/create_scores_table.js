// Usage: node scripts/create_scores_table.js
const AWS = require('aws-sdk');
AWS.config.update({ region: process.env.AWS_REGION || 'ap-south-1' });
const ddb = new AWS.DynamoDB();

const TableName = process.env.SCORES_TABLE || 'ScoresTable';
const EmailIndex = process.env.SCORES_EMAIL_INDEX || 'ScoresByEmailIdx';
const QuizScoreIndex = process.env.SCORES_QUIZ_SCORE_INDEX || 'ScoresByQuizScoreIdx';

async function main(){
  const params = {
    TableName,
    AttributeDefinitions: [
      { AttributeName: 'quiz_id', AttributeType: 'S' },
      { AttributeName: 'ts', AttributeType: 'N' },
      { AttributeName: 'email', AttributeType: 'S' },
      { AttributeName: 'score', AttributeType: 'N' }
    ],
    KeySchema: [
      { AttributeName: 'quiz_id', KeyType: 'HASH' },
      { AttributeName: 'ts', KeyType: 'RANGE' }
    ],
    BillingMode: 'PAY_PER_REQUEST',
    GlobalSecondaryIndexes: [
      {
        IndexName: EmailIndex,
        KeySchema: [
          { AttributeName: 'email', KeyType: 'HASH' },
          { AttributeName: 'ts', KeyType: 'RANGE' }
        ],
        Projection: { ProjectionType: 'ALL' }
      },
      {
        IndexName: QuizScoreIndex,
        KeySchema: [
          { AttributeName: 'quiz_id', KeyType: 'HASH' },
          { AttributeName: 'score', KeyType: 'RANGE' }
        ],
        Projection: { ProjectionType: 'ALL' }
      }
    ]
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


