/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（先天性胆道闭锁 · 小胆宝 BaPal · 罕见病 R3 #16）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（biliary-atresia-main）。
 * `API_PREFIX` 必须为包名 slug（biliary-atresia-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'biliary-atresia-main'
export const PACKAGE_NAME = '@xyb-community/biliary-atresia-workbench'
export const API_PREFIX = 'biliary-atresia'
export const HOME_DIR = 'biliary-atresia'
export const DB_FILE = 'biliary_atresia_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7866
