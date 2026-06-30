import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import MainLayout from '../src/layouts/MainLayout.vue'

vi.mock('/logo.svg', () => ({
  default: 'logo-mock-path'
}))

vi.mock('../src/stores/auth', () => ({
  useAuthStore: () => ({
    logout: vi.fn(),
    user: { id: 'test-user-id' }
  })
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn()
  })
}))

describe('Pruebas de Interfaz y Estructura - MainLayout.vue', () => {

  const mountLayout = () => {
    return mount(MainLayout, {
      global: {
        stubs: {
          'router-link': RouterLinkStub,
          'router-view': true
        }
      }
    })
  }

  it('1. Debe renderizar el nombre de la aplicación (GuauMatch) en la barra superior', () => {
    const wrapper = mountLayout()
    expect(wrapper.text()).toContain('GuauMatch')
  })

  it('2. Debe contener el botón de "Salir" para cerrar sesión', () => {
    const wrapper = mountLayout()
    expect(wrapper.text()).toContain('Salir')
  })

  it('3. La pestaña "Grupos" debe existir en la navegación', () => {
    const wrapper = mountLayout()
    expect(wrapper.text()).toContain('Grupos')
  })

  it('4. La pestaña "Mapa" debe existir en la navegación', () => {
    const wrapper = mountLayout()
    expect(wrapper.text()).toContain('Mapa')
  })

  it('5. La pestaña "Descubrir" debe existir en la navegación', () => {
    const wrapper = mountLayout()
    expect(wrapper.text()).toContain('Descubrir')
  })

  it('6. La pestaña "Perfil" debe existir en la navegación', () => {
    const wrapper = mountLayout()
    expect(wrapper.text()).toContain('Perfil')
  })

  it('7. La cabecera principal debe ser flotante (sticky top-0)', () => {
    const wrapper = mountLayout()
    expect(wrapper.html()).toContain('sticky top-0')
  })

  it('8. La barra de navegación inferior debe estar fijada a la base (fixed bottom-0)', () => {
    const wrapper = mountLayout()
    expect(wrapper.html()).toContain('fixed bottom-0')
  })

  it('9. El layout principal debe tener un límite de ancho definido (max-w-md)', () => {
    const wrapper = mountLayout()
    expect(wrapper.html()).toContain('max-w-md')
  })

  it('10. Deben renderizarse correctamente los iconos SVG del menú', () => {
    const wrapper = mountLayout()
    // Comprueba que hay al menos 5 etiquetas SVG (logo de salir + 4 pestañas de navegación)
    expect(wrapper.findAll('svg').length).toBeGreaterThanOrEqual(5)
  })
})