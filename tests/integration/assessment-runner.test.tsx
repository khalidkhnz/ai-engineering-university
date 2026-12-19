import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { registry } from '@/content/registry'
import { AssessmentRunner } from '@/features/assessments/components/assessment-runner'

describe('AssessmentRunner', () => {
  it('hides answers until submission, then shows score and explanations', async () => {
    const check = registry.getAssessment('attn-check-sdpa')!
    const user = userEvent.setup()
    render(<AssessmentRunner assessment={check} />)

    expect(screen.queryByText(/Correct answer/)).not.toBeInTheDocument()
    expect(screen.queryByText(check.questions[0]!.explanation)).not.toBeInTheDocument()

    await user.click(screen.getByLabelText('(n × d_v)'))
    await user.click(screen.getByLabelText('axis -1 (keys)'))
    await user.click(screen.getByLabelText('d_k'))
    await user.click(screen.getByLabelText('False'))
    await user.click(screen.getByRole('button', { name: 'Submit answers' }))

    expect(await screen.findByTestId('assessment-score')).toHaveTextContent('100%')
    expect(screen.getByText(check.questions[0]!.explanation)).toBeInTheDocument()
  })
})
