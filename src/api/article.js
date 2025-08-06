import request from "@/utils/request"
// 分类：获取文章分类
export const getArticleChannelService = () => request.get('/my/cate/list')
// 分类：新增文章分类
export const addArticleChannelService = (data) => request.post('/my/cate/add', data)
// 分类： 修改文章分类
export const editArticleChannelService = (data) => request.put('/my/cate/info', data)
//分类： 删除文章分类
export const deleteArticleChannelService = (id) => request.delete('/my/cate/del', {
  params: {
    id
  }
})
// 文章：获取文章列表
export const getArticleListService = (params) => request.get('/my/article/list', {
  params
})
// 文章：发布文章
// data是一个对象
export const publishArticleService = (data) => request.post('/my/article/add', data)
//  文章：获取文章详情
export const getArticleDetailService = (id) => request.get('/my/article/info', {
  params: {
    id
  }
})
// 编辑文章
export const editArticleService = (data) => request.put('/my/article/info', data)
// 删除文章接口
export const artDelService = (id) => request.delete('my/article/info', { params: { id } })
