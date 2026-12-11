import { reactive } from 'vue'

const menu = reactive({ open: false })

export function useMenu() {
  function open() {
    menu.open = true
  }

  function close() {
    menu.open = false
  }

  function toggle() {
    menu.open = !menu.open
  }

  return { menu, open, close, toggle }
}
