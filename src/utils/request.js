import axios from "axios";
import { useUserStore } from "@/stores";
import { useRouter } from "vue-router";
const baseURL = 'http://big-event-vue-api-t.itheima.net'
// 创建实例
const instance = axios.create({
  baseURL,
  timeout: 100000
})
// 路由
const router = useRouter()

// 创建请求拦截器
instance.interceptors.request.use((config) => {
  // 用户仓库
  const userStore = useUserStore()
  // 1.添加请求头
  if (userStore.token) {
    config.headers.Authorization = userStore.token
  }
  // console.log(config)
  return config //返回请求配置
}, (error) => {
  return Promise.reject(error);
})
// 添加响应拦截器
instance.interceptors.response.use((res) => {
  // 判断相应是否正确
  if (res.data.code === 0) {
    return res
  }
  // ElMessage({ message: res.data.message || '服务异常', type: 'error' })
  return Promise.reject(res)
}, (error) => {
  // 用户仓库
  // ElMessage({ message: error.response.data.message || '服务异常', type: 'error' })
  if (error.response?.status === 401) {

    router.push('/login')
  }

  return Promise.reject(error)
})
export default instance
export { baseURL }
