import type { Stack } from 'aws-cdk-lib'
import { App, Aspects, DefaultStackSynthesizer } from 'aws-cdk-lib'
import { Template } from 'aws-cdk-lib/assertions'
import { describe, expect, it } from 'vitest'
import { RemovalPolicyDestroyAspect } from '../utils/aspects'
import { AuditStack } from './audit'
import { BudgetStack } from './budget'
import { DriftDetectionStack } from './drift-detection'
import { GarbageCollectionStack } from './garbage-collection'
import { IdentityCenterStack } from './identity-center'

describe('stacks', () => {
  const email = 'email@example.com'

  const defaultStackSynthesizer = new DefaultStackSynthesizer({ generateBootstrapVersionRule: false })
  const app = new App({ defaultStackSynthesizer })
  Aspects.of(app).add(new RemovalPolicyDestroyAspect())

  it.each<([string, Stack])>([
    [
      'budget',
      new BudgetStack(app, 'BudgetStack', { email }),
    ],
    [
      'drift detection',
      new DriftDetectionStack(app, 'DriftDetectionStack', { email }),
    ],
    [
      'garbage collection',
      new GarbageCollectionStack(app, 'GarbageCollectionStack', { email }),
    ],
    [
      'identity center',
      new IdentityCenterStack(app, 'IdentityCenterStack', { instanceArn: 'arn:aws:sso:::instance/ssoins-1234567890abcdef', userId: '94d00cd8-e9e6-4810-b177-b08e84725435' }),
    ],
    [
      'audit',
      new AuditStack(app, 'AuditStack', {}),
    ],
  // eslint-disable-next-line ts/naming-convention
  ])('%s stack matches snapshot', (_name, stack) => {
    const template = Template.fromStack(stack)

    const functions = template.findResources('AWS::Lambda::Function')
    Object.keys(functions).forEach((key) => {
      functions[key].Properties.Code.S3Key = 'REDACTED'
    })

    expect(template).toMatchSnapshot()
  })
})
