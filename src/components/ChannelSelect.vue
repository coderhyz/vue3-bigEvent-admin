<script setup>
import { ref, onMounted } from 'vue'
import { getArticleChannelService } from '@/api/article';
// defineProps({
//   modelValue: {
//     type: [Number, String]
//   }
// })
// const emit = defineEmits(['update:modelValue'])
const selectId = defineModel('selectId')
const channelList = ref([])

async function getChannelList() {
  const res = await getArticleChannelService()
  channelList.value = res.data.data

}


onMounted(() => {
  getChannelList()
})
</script>
<template>
  <el-select style="width: 200px;" v-model="selectId">
    <!-- 每一个选项
     value是提交给后台的数据
     label是显示的数据
     -->
    <el-option v-for="item in channelList" :key="item.id" :label="item.cate_name" :value="item.id"></el-option>

  </el-select>

</template>


<style lang="scss" scoped></style>
