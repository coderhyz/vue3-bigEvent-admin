<script setup>
import { User, Lock } from '@element-plus/icons-vue'
// 用户请求
import { userRegisterService, userLoginService } from '@/api/user'
import { useUserStore } from '@/stores'
import { useRouter } from 'vue-router'
import { ref, reactive, watch } from 'vue'
const isRegister = ref(true)
// 注册表单对象
const modelForm = reactive({
  username: '',
  password: '',
  repassword: ''
})
// 登录表单对象
const loginForm = reactive({
  username: '',
  password: ''

})
// 自定义表单校验规则
const validatePass = (rule, value, callback) => {
  if (value !== modelForm.password) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}
// 表单校验规则 \S
const rules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 5, max: 10, message: '用户名应该为5-10位字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    // 正则校验
    { pattern: /^\S{6,15}$/, message: '密码6-15位字符', trigger: 'blur' }
  ],
  repassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validatePass, trigger: 'blur' }
  ]
})
// 表单模板引用
const formRef = ref()
// 注册表单验证提交

const submitRegisterForm = async (formEl) => {

  if (!formEl) return;

  try {
    await formEl.validate();
    console.log('submit!');
  } catch (error) {
    console.log('error submit!', error);
  }
  try {
    const res = await userRegisterService(modelForm);
    ElMessage.success(res.data.message);
    isRegister.value = false
  } catch (error) {
    console.log(error)
  }

}
const userStore = useUserStore()
const router = useRouter()
//登录表单验证提交
const submitLoginForm = async (formEl) => {
  if (!formEl) return;
  // 预校验表单
  await formEl.validate((valid) => {
    if (!valid) {
      console.log('error submit');
    }
    console.log('success submit');
  });
  // 发起登录请求
  try {
    const res = await userLoginService(loginForm);
    ElMessage({
      message: res.data.message,
      type: 'success'
    });
    // 设置token
    userStore.setToken(res.data.token)
    router.push('/')
  } catch (error) {
    ElMessage.error(error.data.message)
  }
}
// 重置表单
function resetForm(formData) {
  formData.username = '';
  formData.password = '';
  formData.repassword = '';
}
// 监视isRegister的改变
watch(isRegister, () => {
  resetForm(loginForm)
  resetForm(modelForm)
})
</script>

<template>
  <!--
 1. el-row表示一行，一行分成24份
      el-col表示列
      (1) :span="12" 表示在一行中，占12份
      (2) :span="6" 表示在一行中，占6份
      (3) :offset="6" 表示在一行中，左侧偏移量
      el-form 整个表单组件
  3.校验相关
  (1)el-form => :model="ruleForm" 绑定的表单数据对象
  (2)el-form => :rules="rules" 绑定的表单校验
  (3) 表单元素 ->v-model ="ruleForm.name"
  (4)prop配置生效的是哪个校验规则
  -->
  <el-row class="login-page">
    <el-col :span="12" class="bg"></el-col>
    <el-col :span="6" :offset="3" class="form">
      <!-- 注册表单部分 -->
      <el-form :model="modelForm" :rules="rules" ref="formRef" size="large" autocomplete="off" v-if="isRegister">
        <el-form-item>
          <h1>注册</h1>
        </el-form-item>
        <!-- 用户名 -->
        <el-form-item prop="username">
          <el-input :prefix-icon="User" v-model="modelForm.username" placeholder="请输入用户名"></el-input>
        </el-form-item>
        <!-- 密码 -->
        <el-form-item prop="password">
          <el-input :prefix-icon="Lock" v-model="modelForm.password" type="password" placeholder="请输入密码"></el-input>
        </el-form-item>
        <!-- 再次输入密码 -->
        <el-form-item prop="repassword">
          <el-input :prefix-icon="Lock" v-model="modelForm.repassword" type="password" placeholder="请再次输入密码"></el-input>
        </el-form-item>
        <!-- 提交表单 -->
        <el-form-item>
          <el-button class="button" type="primary" auto-insert-space @click="submitRegisterForm(formRef)">
            注册
          </el-button>
        </el-form-item>
        <el-form-item class="flex">
          <el-link type="info" never @click="isRegister = false">
            ← 返回
          </el-link>
        </el-form-item>
      </el-form>
      <!-- 登录表单部分 -->
      <el-form :model="loginForm" :rules="rules" ref="formRef" size="large" autocomplete="off" v-else>
        <el-form-item>
          <h1>登录</h1>
        </el-form-item>
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" :prefix-icon="User" placeholder="请输入用户名"></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input name="password" v-model="loginForm.password" :prefix-icon="Lock" type="password"
            placeholder="请输入密码"></el-input>
        </el-form-item>
        <el-form-item class="flex">
          <div class="flex">
            <el-checkbox>记住我</el-checkbox>
            <el-link type="primary" never>忘记密码？</el-link>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button class="button" type="primary" auto-insert-space @click="submitLoginForm(formRef)">登录</el-button>
        </el-form-item>
        <el-form-item class="flex">
          <el-link type="info" never @click="isRegister = true">
            注册 →
          </el-link>
        </el-form-item>
      </el-form>
    </el-col>
  </el-row>
</template>

<style lang="scss" scoped>
.login-page {
  height: 100vh;
  background-color: #fff;

  .bg {
    background: url('@/assets/logo2.png') no-repeat 60% center / 240px auto,
      url('@/assets/login_bg.jpg') no-repeat center / cover;
    // border-radius: 0 20px 20px 0;
  }

  .form {
    display: flex;
    // 子元素沿着垂直方向排列，从上到下。
    flex-direction: column;
    justify-content: center;
    //  设置为不能选择文本
    user-select: none;

    .title {
      margin: 0 auto;
    }

    .button {
      width: 100%;
    }

    .flex {
      width: 100%;
      display: flex;
      justify-content: space-between;
    }
  }
}
</style>
