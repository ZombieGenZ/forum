<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Tooltip } from 'bootstrap'
import CKEditorComponent from './CKEditorComponent.vue'
import { formatDateFull } from '@/utils/date.utils'
import { isNullOrEmpty } from '@/utils/string.utils'
import HTTPSTATUS from '../constants/httpStatus.constants.ts'
import { RESPONSE_CODE } from '../constants/responseCode.constants.ts'
import { ColorType } from '../constants/colors.constants.ts'
import { useToast } from 'vue-toastification'
const toast = useToast()

const props = defineProps({
  _id: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  user_display_name: {
    type: String,
    required: true,
  },
  user_color: {
    type: Object,
    required: true,
  },
  user_username: {
    type: String,
    required: true,
  },
  user_is_verified: {
    type: Boolean,
    required: true,
  },
  can_edit: {
    type: Boolean,
    required: true,
  },
  updated_at: {
    type: Date,
    required: true,
  },
  getComment: {
    type: Function,
    required: true,
  },
})

const content = ref(props.content)

onMounted(() => {
  const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]')
  tooltipTriggerList.forEach((tooltipTriggerEl) => {
    new Tooltip(tooltipTriggerEl)
  })
})

const updateComment = () => {
  if (isNullOrEmpty(content.value)) {
    toast.warning('Không được để trống nội dung của bình luận')
    return
  }

  const access_token = localStorage.getItem('access_token')
  const refresh_token = localStorage.getItem('refresh_token')

  fetch(`${import.meta.env.VITE_API_URL}/api/comments/update`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${access_token}`,
    },
    body: JSON.stringify({
      refresh_token,
      comment_id: props._id,
      content: content.value,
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
      if (data.code === RESPONSE_CODE.AUTHENTICATION_FAILED) {
        toast.warning(data.message)
        return
      }

      if (data.code === RESPONSE_CODE.INPUT_DATA_ERROR) {
        for (const key in data.errors) {
          if (Object.prototype.hasOwnProperty.call(data.errors, key)) {
            toast.warning(data.errors[key].msg)
          }
        }
        return
      }

      if (data.code === RESPONSE_CODE.UPDATE_COMMENT_SUCCESSFUL) {
        content.value = ''
        props.getComment()
        toast.success(data.message)
        document.getElementById(`#editModal-${props._id}`)?.querySelector('.btn-close')?.click()
        return
      } else {
        toast.error(data.message)
      }
    })
}

const deleteComment = () => {
  const access_token = localStorage.getItem('access_token')
  const refresh_token = localStorage.getItem('refresh_token')

  fetch(`${import.meta.env.VITE_API_URL}/api/comments/delete`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${access_token}`,
    },
    body: JSON.stringify({
      refresh_token,
      comment_id: props._id,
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
      if (data.code === RESPONSE_CODE.AUTHENTICATION_FAILED) {
        toast.warning(data.message)
        return
      }

      if (data.code === RESPONSE_CODE.INPUT_DATA_ERROR) {
        for (const key in data.errors) {
          if (Object.prototype.hasOwnProperty.call(data.errors, key)) {
            toast.warning(data.errors[key].msg)
          }
        }
        return
      }

      if (data.code === RESPONSE_CODE.DELETE_COMMENT_SUCCESSFUL) {
        props.getComment()
        toast.success(data.message)
        document.getElementById(`#deleteModal-${props._id}`)?.querySelector('.btn-close')?.click()
        return
      } else {
        toast.error(data.message)
      }
    })
}

const getUserTextColorStyle = () => {
  const textColorType = props.user_color.type || ColorType.COLOR_BASIC
  switch (textColorType) {
    case ColorType.COLOR_BASIC:
      return { color: props.user_color.color?.color || '#000' }
    case ColorType.COLOR_GRADIENT_2:
      return {
        background: `linear-gradient(to right, ${props.user_color.color?.color1 || '#000'}, ${props.user_color.color?.color2 || '#000'})`,
        backgroundClip: 'text',
        color: 'transparent',
      }
    case ColorType.COLOR_GRADIENT_3:
      return {
        background: `linear-gradient(to right, ${props.user_color.color?.color1 || '#000'}, ${props.user_color.color?.color2 || '#000'}, ${props.user_color.color?.color3 || '#000'})`,
        backgroundClip: 'text',
        color: 'transparent',
      }
    case ColorType.COLOR_RAMBOW:
      return {
        background: 'linear-gradient(90deg, red, orange, yellow, green, blue, indigo, violet, red)',
        backgroundSize: '800%',
        animation: 'rainbowAnimation 30s linear infinite',
        backgroundClip: 'text',
        color: 'transparent',
      }
    default:
      return { color: '#000' }
  }
}
</script>

<template>
  <div class="col">
    <div class="card p-2 position-relative">
      <div class="d-flex justify-content-between align-items-center">
        <router-link
          :to="`/profile/${props.user_username}`"
          class="text-decoration-none text-black d-inline"
          style="cursor: pointer"
          ><span :style="getUserTextColorStyle()">{{ props.user_display_name }}&nbsp;</span>
          <i
            class="bi bi-check-circle-fill"
            style="color: rgb(51, 153, 255)"
            data-bs-toggle="tooltip"
            data-bs-placement="top"
            data-bs-title="Đã xác minh"
          ></i>
        </router-link>
        <div class="dropdown" v-if="props.can_edit">
          <button
            class="btn"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            style="padding: 0; border: none; background: none"
          >
            <i class="bi bi-three-dots" style="font-size: 1.2rem"></i>
          </button>
          <ul class="dropdown-menu">
            <li>
              <button
                class="dropdown-item"
                data-bs-toggle="modal"
                :data-bs-target="`#editModal-${props._id}`"
                style="cursor: pointer"
              >
                Sửa
              </button>
            </li>
            <li>
              <button
                class="dropdown-item"
                data-bs-toggle="modal"
                :data-bs-target="`#deleteModal-${props._id}`"
                style="cursor: pointer"
              >
                Xóa
              </button>
            </li>
          </ul>
        </div>
      </div>
      <p class="mb-0 mb-1">{{ formatDateFull(new Date()) }}</p>
      <p class="mb-0" v-html="props.content"></p>
    </div>

    <div
      v-if="props.can_edit"
      class="modal fade"
      :id="`editModal-${props._id}`"
      tabindex="-1"
      :aria-labelledby="`#editModalLabel-${props._id}`"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" :id="`editModalLabel-${props._id}`">Sửa bình luận</h5>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body">
            <form>
              <label class="form-label">Nội dung</label>
              <CKEditorComponent v-model="content"></CKEditorComponent>
            </form>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              data-bs-dismiss="modal"
              style="background-color: #6c757d; border-color: #6c757d"
            >
              Hủy
            </button>
            <button
              type="button"
              class="btn btn-primary"
              style="background-color: #007bff; border-color: #007bff"
              @click="updateComment"
              data-bs-dismiss="modal"
            >
              Lưu
            </button>
          </div>
        </div>
      </div>
    </div>

    <div
      class="modal fade"
      :id="`deleteModal-${props._id}`"
      tabindex="-1"
      :aria-labelledby="`#deleteModalLabel-${props._id}`"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" :id="`deleteModalLabel-${props._id}`">Xác nhận xóa</h5>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body">Bạn có chắc chắn muốn xóa bình luận này?</div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              data-bs-dismiss="modal"
              style="background-color: #6c757d; border-color: #6c757d"
            >
              Hủy
            </button>
            <button
              type="button"
              class="btn btn-danger"
              style="background-color: #dc3545; border-color: #dc3545"
              @click="deleteComment"
              data-bs-dismiss="modal"
            >
              Xóa
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
