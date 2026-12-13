// Packages
import {
  CreateQueueCommand, DeleteQueueCommand, GetQueueAttributesCommand, type SQSClient,
} from '@aws-sdk/client-sqs'
// Local
import { config } from '#src/config.js'

export type TestQueues = {
  queueUrl: string
  dlqUrl: string
  remove: () => Promise<void>
}

const create = async (
  client: SQSClient,
  name: string,
  attributes: Record<string, string>,
): Promise<string> => {
  const command = new CreateQueueCommand( { QueueName: name, Attributes: attributes } )
  const created = await client.send( command )
  return created.QueueUrl ?? ''
}

// A queue and DLQ of their own, so a running dev worker can't take a test's messages.
// The short visibility timeout lets redelivery happen within a test.
export const createTestQueues = async ( client: SQSClient ): Promise<TestQueues> => {
  const name = `${ config.APP_GROUP }_Test_${ Date.now() }`
  const dlqUrl = await create( client, `${ name }_DLQ`, {} )
  const dlq = await client.send( new GetQueueAttributesCommand( {
    QueueUrl: dlqUrl, AttributeNames: [ 'QueueArn' ],
  } ) )
  const queueUrl = await create( client, name, {
    VisibilityTimeout: '1',
    RedrivePolicy: JSON.stringify( {
      deadLetterTargetArn: dlq.Attributes?.QueueArn, maxReceiveCount: '3',
    } ),
  } )
  return {
    queueUrl,
    dlqUrl,
    remove: async () => {
      await client.send( new DeleteQueueCommand( { QueueUrl: queueUrl } ) )
      await client.send( new DeleteQueueCommand( { QueueUrl: dlqUrl } ) )
    },
  }
}

export const queueAttributes = async (
  client: SQSClient,
  queueUrl: string,
): Promise<Record<string, string>> => {
  const command = new GetQueueAttributesCommand( {
    QueueUrl: queueUrl, AttributeNames: [ 'All' ],
  } )
  return ( await client.send( command ) ).Attributes ?? {}
}

// Waiting plus in flight: 0 once every message has been deleted or moved away.
export const queueDepth = async ( client: SQSClient, queueUrl: string ): Promise<number> => {
  const attributes = await queueAttributes( client, queueUrl )
  return Number( attributes.ApproximateNumberOfMessages ) +
    Number( attributes.ApproximateNumberOfMessagesNotVisible )
}
