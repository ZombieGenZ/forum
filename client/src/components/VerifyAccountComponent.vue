<script setup lang="ts">
import HTTPSTATUS from '@/constants/httpStatus.constants'
import { RESPONSE_CODE } from '@/constants/responseCode.constants'
import { isNullOrEmpty } from '@/utils/string.utils'
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
const toast = useToast()
const route = useRoute()

const message = ref('Đang xác thực...')

const verify = () => {
  const token = route.query.token as string

  if (isNullOrEmpty(token)) {
    message.value = 'Mã xác thực không hợp lệ'
    return
  }

  const access_token = localStorage.getItem('access_token')
  const refresh_token = localStorage.getItem('refresh_token')
  fetch(`${import.meta.env.VITE_API_URL}/api/users/verify-account`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${access_token}`,
    },
    body: JSON.stringify({
      refresh_token,
      token,
    }),
  })
    .then((res) => {
      if (res.status === HTTPSTATUS.INTERNAL_SERVER_ERROR) {
        toast.error('Lỗi khi kết nối đến máy chủ')
        return Promise.reject()
      }
      return res.json()
    })
    .then((data) => {
      if (data.code === RESPONSE_CODE.INPUT_DATA_ERROR) {
        message.value = 'Mã xác thực không hợp lệ'
        return
      }

      if (data.code === RESPONSE_CODE.VERIFY_ACCOUNT_SUCCESSFUL) {
        toast.success(data.message)
        message.value = data.message
        return
      } else {
        toast.error(data.message)
      }
    })
}

verify()
</script>

<template>
  <div class="d-flex flex-column justify-content-center align-items-center">
    <h1 class="h1 mt-3 mt-lg-5 mb-3">{{ message }}</h1>
    <router-link to="/">
      <button class="btn btn-primary">Trời về trang chủ</button>
    </router-link>
  </div>
</template>
