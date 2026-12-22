import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { KunAlert } from '../components/KunAlert'
import { KunBtn } from '../components/KunBtn'
import { KunDialog } from '../components/KunDialog'
import { KunForm } from '../components/KunForm'
import { KunSelect } from '../components/KunSelect'
import { KunTextField } from '../components/KunTextField'

// Componentes del login del POS y de la tienda: cada uno monta y muestra su contenido.
describe('smoke de componentes', () => {
  it('KunBtn muestra su texto y emite click', async () => {
    const wrapper = mount(KunBtn, { slots: { default: 'Ingresar' } })

    await wrapper.trigger('click')

    expect(wrapper.text()).toContain('Ingresar')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('KunTextField muestra la etiqueta y emite el valor escrito', async () => {
    const wrapper = mount(KunTextField, { props: { label: 'Email', modelValue: '' } })

    await wrapper.find('input').setValue('ana@example.com')

    expect(wrapper.text()).toContain('Email')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['ana@example.com'])
  })

  it('KunForm renderiza sus campos y valida', async () => {
    const form = ref<InstanceType<typeof KunForm>>()
    const wrapper = mount(defineComponent({
      setup: () => () => h(KunForm, { ref: form }, () => h(KunTextField, { label: 'Contraseña', modelValue: 'secret123' })),
    }))

    const result = await form.value!.validate()

    expect(wrapper.text()).toContain('Contraseña')
    expect(result.valid).toBe(true)
  })

  it('KunDialog abierto muestra su contenido', async () => {
    mount(KunDialog, { props: { modelValue: true }, slots: { default: 'Seleccione la sucursal' }, attachTo: document.body })
    await flushPromises()

    expect(document.body.textContent).toContain('Seleccione la sucursal')
  })

  it('KunSelect muestra la etiqueta y el ítem elegido', () => {
    const wrapper = mount(KunSelect, {
      props: { label: 'Sucursal', items: [{ id: 1, name: 'Centro' }], itemTitle: 'name', itemValue: 'id', modelValue: 1 },
    })

    expect(wrapper.text()).toContain('Sucursal')
    expect(wrapper.find('input').element.value).toBe('Centro')
  })

  it('KunAlert visible muestra título y mensaje', async () => {
    mount(KunAlert, { props: { modelValue: true, title: 'Error', message: 'Credenciales inválidas' }, attachTo: document.body })
    await flushPromises()

    expect(document.body.textContent).toContain('Error')
    expect(document.body.textContent).toContain('Credenciales inválidas')
  })
})
