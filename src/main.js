import { createApp } from 'vue';
import naive from 'naive-ui';
import Main from './main.vue';
import icons from './lib/icons.js';
import {
  t,
  i18nState,
  setLocale,
  SITE_LANGUAGES,
} from './lib/i18n.js';
import './lib/extra-moves.js';
import './lib/extra-strokes.js';

const app = createApp(Main);

app.use(naive);
app.use(icons);

app.config.globalProperties.$t = t;
app.config.globalProperties.$i18n = i18nState;
app.config.globalProperties.$setLocale = setLocale;
app.config.globalProperties.$siteLanguages = SITE_LANGUAGES;

app.config.unwrapInjectedRef = true;

app.mount('#app');
