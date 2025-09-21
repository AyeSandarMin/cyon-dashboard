import { renderHook, act } from '@testing-library/react'
import { useCyonStore } from '../cyon-store'

const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true
})

beforeEach(() => {
  localStorageMock.clear.mockClear()
  localStorageMock.getItem.mockClear()
  localStorageMock.setItem.mockClear()
  localStorageMock.removeItem.mockClear()
  
  const { result } = renderHook(() => useCyonStore())
  act(() => {
    result.current.clearAllHoldings()
  })
})

describe('Cyon Store', () => {
  it('should start with empty holdings', () => {
    const { result } = renderHook(() => useCyonStore())
    
    expect(result.current.holdings).toEqual([])
    expect(result.current.dashboardName).toBe('Cyon Dashboard')
  })

  it('should add a new holding', () => {
    const { result } = renderHook(() => useCyonStore())
    
    const newHolding = {
      coinId: 'bitcoin',
      symbol: 'BTC',
      name: 'Bitcoin',
      amount: 0.5,
      averageCost: 45000
    }

    act(() => {
      result.current.addHolding(newHolding)
    })

    expect(result.current.holdings).toHaveLength(1)
    expect(result.current.holdings[0]).toMatchObject(newHolding)
    expect(result.current.holdings[0].id).toBeDefined()
    expect(result.current.holdings[0].addedAt).toBeDefined()
  })

  it('should remove a holding', () => {
    const { result } = renderHook(() => useCyonStore())
    
    act(() => {
      result.current.addHolding({
        coinId: 'bitcoin',
        symbol: 'BTC',
        name: 'Bitcoin',
        amount: 0.5,
        averageCost: 45000
      })
    })

    expect(result.current.holdings).toHaveLength(1) // Verify it was added

    const holdingId = result.current.holdings[0].id

    act(() => {
      result.current.removeHolding(holdingId)
    })

    expect(result.current.holdings).toHaveLength(0)
  })

  it('should update a holding', () => {
    const { result } = renderHook(() => useCyonStore())
    
    act(() => {
      result.current.addHolding({
        coinId: 'bitcoin',
        symbol: 'BTC',
        name: 'Bitcoin',
        amount: 0.5,
        averageCost: 45000
      })
    })

    const holdingId = result.current.holdings[0].id

    act(() => {
      result.current.updateHolding(holdingId, { amount: 1.0 })
    })

    expect(result.current.holdings[0].amount).toBe(1.0)
    expect(result.current.holdings[0].averageCost).toBe(45000)
  })

  it('should clear all holdings', () => {
    const { result } = renderHook(() => useCyonStore())
    
    expect(result.current.holdings).toHaveLength(0)
    
    act(() => {
      result.current.addHolding({
        coinId: 'bitcoin',
        symbol: 'BTC',
        name: 'Bitcoin',
        amount: 0.5,
        averageCost: 45000
      })
      result.current.addHolding({
        coinId: 'ethereum',
        symbol: 'ETH',
        name: 'Ethereum',
        amount: 2.0,
        averageCost: 3000
      })
    })

    expect(result.current.holdings).toHaveLength(2)

    act(() => {
      result.current.clearAllHoldings()
    })

    expect(result.current.holdings).toHaveLength(0)
  })
})