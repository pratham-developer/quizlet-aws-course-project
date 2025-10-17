const AWS = require('aws-sdk');
const docClient = new AWS.DynamoDB.DocumentClient({ region: process.env.AWS_REGION || 'ap-south-1' });

const SCORES_TABLE = process.env.SCORES_TABLE || 'ScoresTable';

// Partition by quiz_id, sort by score timestamp for leaderboards and history queries

async function recordScore({ quiz_id, email, score, total, details }){
  const ts = Date.now();
  const item = { quiz_id, email, ts, score, total, details };
  await docClient.put({ TableName: SCORES_TABLE, Item: item }).promise();
  return item;
}

async function getUserHistory(email){
  // GSI on email recommended: GSI1PK = email, GSI1SK = ts
  const indexName = process.env.SCORES_EMAIL_INDEX || 'ScoresByEmailIdx';
  const params = {
    TableName: SCORES_TABLE,
    IndexName: indexName,
    KeyConditionExpression: 'email = :e',
    ExpressionAttributeValues: { ':e': email },
    ScanIndexForward: false
  };
  const data = await docClient.query(params).promise();
  return data.Items || [];
}

async function getLeaderboard(quiz_id, limit=10){
  // Design: SK = negative score first or use GSI with score as sort key
  const indexName = process.env.SCORES_QUIZ_SCORE_INDEX || 'ScoresByQuizScoreIdx';
  const params = {
    TableName: SCORES_TABLE,
    IndexName: indexName,
    KeyConditionExpression: 'quiz_id = :q',
    ExpressionAttributeValues: { ':q': quiz_id },
    ScanIndexForward: false,
    Limit: limit
  };
  const data = await docClient.query(params).promise();
  return data.Items || [];
}

module.exports = { recordScore, getUserHistory, getLeaderboard };


