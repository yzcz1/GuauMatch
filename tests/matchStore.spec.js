import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useMatchStore } from '../src/stores/match'

vi.mock('../src/supabase', () => ({
  supabase: {}
}))

vi.mock('../src/stores/auth', () => ({
  useAuthStore: () => ({
    user: { id: 'test-user' }
  })
}))

describe('Pruebas de Lógica y Estado Global - match.js', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('1. El estado global de carga (isLoading) debe inicializarse en falso', () => {
    const store = useMatchStore()
    expect(store.isLoading).toBe(false)
  })

  it('2. La matriz de candidatos debe comenzar completamente vacía', () => {
    const store = useMatchStore()
    expect(store.candidates.length).toBe(0)
  })

  it('3. El ID del perro activo (activeDogId) debe ser nulo por defecto', () => {
    const store = useMatchStore()
    expect(store.activeDogId).toBe(null)
  })

  it('4. El objeto de filtros avanzados debe existir', () => {
    const store = useMatchStore()
    expect(store.currentFilters).toBeDefined()
  })

  it('5. El filtro de sexo debe estar configurado por defecto en "any"', () => {
    const store = useMatchStore()
    expect(store.currentFilters.gender).toBe('any')
  })

  it('6. El filtro de tamaño debe estar configurado por defecto en "any"', () => {
    const store = useMatchStore()
    expect(store.currentFilters.size).toBe('any')
  })

  it('7. El filtro de nivel de energía debe estar configurado por defecto en "any"', () => {
    const store = useMatchStore()
    expect(store.currentFilters.energy).toBe('any')
  })

  it('8. La lista de candidatos debe ser estructuralmente un Array válido', () => {
    const store = useMatchStore()
    expect(Array.isArray(store.candidates)).toBe(true)
  })

  it('9. La función loadCandidates debe estar inyectada en el Store', () => {
    const store = useMatchStore()
    expect(typeof store.loadCandidates).toBe('function')
  })

  it('10. La función registerSwipe debe estar inyectada en el Store', () => {
    const store = useMatchStore()
    expect(typeof store.registerSwipe).toBe('function')
  })
})