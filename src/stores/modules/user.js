import { ref } from 'vue'
import { defineStore } from 'pinia'
import { userGetInfoService } from '@/api/user'
export const useUserStore = defineStore('user', () => {
  // 用户token
  const token = ref('')
  const userinfo = ref({})
  // 设置token
  function setToken(newToken) {
    token.value = newToken
  }
  // 移除token
  function removeToken() {
    token.value = ''
  }
  // 获取用户信息
  async function getUserInfo() {
    const res = await userGetInfoService()
    userinfo.value = res.data.data

  }
  // 设置用户信息
  function setUser(obj) {
    userinfo.value = obj
  }
  return { token, userinfo, setToken, removeToken, setUser, getUserInfo }
  // 持久化存储
}, { persist: true })
