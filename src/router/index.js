import { useUserStore } from '@/stores'
import { createRouter, createWebHistory } from 'vue-router'
//vite中的环境变量 import.meta.env.BASE_URL
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    //登录一级路由
    { path: '/login', component: () => import('@/views/login/LoginPage.vue') },
    // layout一级路由
    {
      path: '/',
      component: () => import('@/views/layout/LayoutContainer.vue'),
      redirect: '/article/manage',
      // 二级路由
      children: [
        {
          path: '/article/manage',
          component: () => import("@/views/article/ArticleManage.vue")
        },
        {
          path: '/article/manage',
          component: () => import("@/views/article/ArticleManage.vue")
        },
        {
          path: '/article/channel',
          component: () => import("@/views/article/ArticleChannel.vue")
        },
        {
          path: '/user/profile',
          component: () => import("@/views/user/UserProfile.vue")
        },
        {
          path: '/user/avatar',
          component: () => import("@/views/user/UserAvatar.vue")
        },
        {
          path: '/user/password',
          component: () => import("@/views/user/UserPassword.vue")
        },
      ]
    },
    // 捕获 404 Not found 路由
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/404/NotFound.vue') },
  ],
})
// 登录访问拦截=>默认直接放行
// 根据返回值决定,放行还是拦截
// 返回值:
// 1.undefined/true直接放行
// 2.false拦回from的地址页面
// 3.具体路径或者路径对象
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  // 如果没有 token 且目标路径不是登录页，重定向到登录页
  if (!userStore.token && to.path !== '/login') {
    next('/login')
  } else if (userStore.token && to.path === '/login') {
    // 如果有 token 且目标路径是登录页，重定向到主页（或其他默认页面）
    next('/') // 假设主页路径是 '/'
  } else {
    next()
  }




  // 其他情况正常跳转

});
export default router
