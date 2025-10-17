const AWS = require('aws-sdk');
const lambda = new AWS.Lambda({ region: process.env.AWS_REGION || 'ap-south-1' });

const LAMBDA_NAME = process.env.EVAL_LAMBDA || 'evaluateQuizFunction';

async function invokeEvaluateLambda(payload){
  const params = {
    FunctionName: LAMBDA_NAME,
    InvocationType: 'RequestResponse',
    Payload: JSON.stringify(payload)
  };
  const resp = await lambda.invoke(params).promise();
  const body = JSON.parse(resp.Payload);
  // body should be { score, total, details }
  return body;
}

module.exports = { invokeEvaluateLambda };
