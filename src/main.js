import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createBootstrap } from 'bootstrap-vue-next'
import {
  BApp, BButton, BCard, BCol, BContainer, BListGroup, BListGroupItem, BRow, BSpinner, BTable,
} from 'bootstrap-vue-next/components'
import FontAwesomeIcon from './fa.config'

import 'bootstrap/dist/css/bootstrap.css'
import 'bootstrap-vue-next/dist/bootstrap-vue-next.css'

const app = createApp(App)

app.use(router)
app.use(createBootstrap())

// Register the Bootstrap components used in templates (kebab-case tags such as <b-button>)
const bootstrapComponents = {
  BApp, BButton, BCard, BCol, BContainer, BListGroup, BListGroupItem, BRow, BSpinner, BTable,
}
Object.entries(bootstrapComponents).forEach(([name, component]) => app.component(name, component))

app.component('font-awesome-icon', FontAwesomeIcon) // registered globally

app.mount('#app')
