<script setup lang="ts">
import { ref } from 'vue'
import HTTPSTATUS from '@/constants/httpStatus.constants'
import { RESPONSE_CODE } from '@/constants/responseCode.constants'
import { isNullOrEmpty } from '@/utils/string.utils'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
const toast = useToast()
const route = useRoute()
const router = useRouter()

const tokens = ref('')
const new_password = ref('')
const confirm_new_password = ref('')

const verify = () => {
  const token = route.query.token as string

  if (isNullOrEmpty(token)) {
    router.push('/')
    return
  }

  fetch(`${import.meta.env.VITE_API_URL}/api/users/verify-forgot-password-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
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
        router.push('/')
        return
      }

      if (data.code === RESPONSE_CODE.VERIFY_FORGOT_PASSWORD_TOKEN_SUCCESSFUL) {
        tokens.value = token
        return
      } else {
        toast.error(data.message)
      }
    })
}

verify()

const changePassword = () => {
  if (isNullOrEmpty(new_password.value) || isNullOrEmpty(confirm_new_password.value)) {
    if (isNullOrEmpty(new_password.value)) {
      toast.warning('Không được bỏ trống mật khẩu mới')
    }
    if (isNullOrEmpty(confirm_new_password.value)) {
      toast.warning('Không được bỏ trống xác nhận mật khẩu mới')
    }
    return
  }

  fetch(`${import.meta.env.VITE_API_URL}/api/users/forgot-password`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      token: tokens.value,
      new_password: new_password.value,
      confirm_new_password: confirm_new_password.value,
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
        for (const key in data.errors) {
          if (Object.prototype.hasOwnProperty.call(data.errors, key)) {
            toast.warning(data.errors[key].msg)
          }
        }
        return
      }

      if (data.code === RESPONSE_CODE.INPUT_DATA_ERROR) {
        router.push('/')
        return
      }

      if (data.code === RESPONSE_CODE.FORGOT_PASSWORD_SUCCESSFUL) {
        toast.success(data.message)
        setTimeout(() => {
          router.push('/')
        }, 3000)
        return
      } else {
        toast.error(data.message)
      }
    })
}
</script>

<template>
  <div class="container d-flex justify-content-center align-items-center" style="min-height: 80vh">
    <div class="card shadow border-0 p-3" style="width: 100%; max-width: 400px">
      <h2 class="mb-2">Đặt Lại Mật Khẩu</h2>
      <div>
        <div class="mb-3">
          <label for="newPassword" class="form-label">Mật khẩu mới</label>
          <input
            type="password"
            class="form-control"
            id="newPassword"
            placeholder="Nhập mật khẩu mới của bạn"
            v-model="new_password"
          />
        </div>
        <div class="mb-3">
          <label for="confirmPassword" class="form-label">Xác nhận mật khẩu mới</label>
          <input
            type="password"
            class="form-control"
            id="confirmPassword"
            placeholder="Xác nhận mật khẩu mới của bạn"
            v-model="confirm_new_password"
          />
        </div>
        <button class="btn btn-primary w-100" @click="changePassword">Đặt lại mật khẩu</button>
      </div>
    </div>
  </div>
</template>
