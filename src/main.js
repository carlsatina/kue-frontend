import { createApp } from "vue";
import App from "./App.vue";
import router from "./router.js";
import "./styles.css";
import { initTheme } from "./state/themeStore.js";
import { initMonitoring } from "./monitoring.js";
import { initAnalytics } from "./analytics.js";

initTheme();

const app = createApp(App);
initMonitoring(app, router);
initAnalytics(router);
app.use(router).mount("#app");
