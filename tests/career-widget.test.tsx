/** @jest-environment jsdom */
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MantineProvider } from '@mantine/core'
import CareerAssistant from '../src/features/career-assistant/CareerAssistant'
import { registerVisit, trackInteraction } from '../src/features/visitor-analytics/client'
jest.mock('../src/features/visitor-analytics/client', () => ({
  registerVisit: jest.fn(async () => 42),
  trackInteraction: jest.fn(async () => 42),
}))
test('opens, displays real API result, answers a question, resets and closes', async () => {
  render(<MantineProvider><CareerAssistant/></MantineProvider>)
  await screen.findByText('42 visits')
  expect(registerVisit).toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button',{name:'Open Barb AI career assistant'}))
  expect(screen.getByRole('region',{name:'Barb AI career assistant'})).toBeTruthy()
  fireEvent.click(screen.getByRole('button',{name:'Education & credentials'}))
  expect(screen.getByText(/Brenau University/)).toBeTruthy()
  expect(trackInteraction).toHaveBeenCalledWith('chat')
  fireEvent.change(screen.getByRole('textbox',{name:'Ask about Barb'}),{target:{value:'What is her GitHub?'}})
  fireEvent.click(screen.getByRole('button',{name:'Send question'}))
  await waitFor(()=>expect(screen.getByRole('link',{name:'All repositories'})).toBeTruthy())
  fireEvent.click(screen.getByRole('button',{name:'Reset conversation'}))
  expect(screen.queryByText(/Brenau University/)).toBeNull()
  fireEvent.click(screen.getByRole('button',{name:'Close chat'}))
  expect(screen.queryByRole('region',{name:'Barb AI career assistant'})).toBeNull()
})
