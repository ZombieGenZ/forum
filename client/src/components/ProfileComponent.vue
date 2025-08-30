<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { onMounted, ref, inject, watch, nextTick, computed } from 'vue'
import { Tooltip } from 'bootstrap'
import PostCardComponent from './PostCardComponent.vue'
import { RESPONSE_CODE } from '../constants/responseCode.constants.ts'
import HTTPSTATUS from '../constants/httpStatus.constants.ts'
import { ColorType } from '../constants/colors.constants.ts'
import { formatDate } from '../utils/date.utils.ts'
import { isNullOrEmpty, isValidAlphanumeric } from '../utils/string.utils.ts'
import { useToast } from 'vue-toastification'
import { isValidVietnameseLocalPhoneNumber } from '../utils/phone.utils.ts'
import { formatNumberFull } from '../utils/number.utils.ts'
const toast = useToast()
const userData = ref<{ isLogin: boolean; account?: UserType }>()
const user = inject('userData')

watch(
  () => user.value,
  (newUser) => {
    if (newUser) {
      userData.value = newUser
    }
  },
  { immediate: true },
)

const profileAccountData = ref<any>()
const profileStatisticalData = ref<any>()
const profilePostData = ref<any>()
const filteredPostData = ref<any[]>([])
const searchQuery = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(25)
const isLoading = ref(true)

const editUsername = ref('')
const editDisplayName = ref('')
const editPhone = ref('')

const editPassword = ref('')
const editNewPassword = ref('')
const editConfirmNewPassword = ref('')

const textColorType = ref<string>('basic')
const textBasicColor = ref<string>('#000000')
const textGradient2Color1 = ref<string>('#000000')
const textGradient2Color2 = ref<string>('#ffffff')
const textGradient3Color1 = ref<string>('#000000')
const textGradient3Color2 = ref<string>('#ffffff')
const textGradient3Color3 = ref<string>('#ff0000')

const props = defineProps({
  id: {
    type: String,
  },
})

const getProfileData = () => {
  isLoading.value = true
  fetch(`${import.meta.env.VITE_API_URL}/api/users/get-user-statistical?username=${props.id}`)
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

      if (data.code === RESPONSE_CODE.GET_USER_INFOMATION_SUCCESSFUL) {
        profileAccountData.value = data.account
        profileStatisticalData.value = data.statistical
        profilePostData.value = data.posts
        filteredPostData.value = data.posts

        editDisplayName.value = profileAccountData.value.display_name
        editUsername.value = profileAccountData.value.username
        editPhone.value = profileAccountData.value.phone

        let colorTextType
        if (data.account.display_color.type === ColorType.COLOR_BASIC) {
          colorTextType = 'basic'
        } else if (data.account.display_color.type === ColorType.COLOR_GRADIENT_2) {
          colorTextType = 'gradient2'
        } else if (data.account.display_color.type === ColorType.COLOR_GRADIENT_3) {
          colorTextType = 'gradient3'
        } else {
          colorTextType = 'rainbow'
        }
        textColorType.value = colorTextType
        textBasicColor.value = data.account.display_color.color?.color || '#000000'
        textGradient2Color1.value = data.account.display_color.color?.color1 || '#000000'
        textGradient2Color2.value = data.account.display_color.color?.color2 || '#ffffff'
        textGradient3Color1.value = data.account.display_color.color?.color1 || '#000000'
        textGradient3Color2.value = data.account.display_color.color?.color2 || '#ffffff'
        textGradient3Color3.value = data.account.display_color.color?.color3 || '#ff0000'

        nextTick(() => {
          loadTooltip()
          isLoading.value = false
        })
        return
      } else {
        toast.error(data.message)
        isLoading.value = false
      }
    })
    .catch(() => {
      isLoading.value = false
    })
}

getProfileData()

const loadTooltip = () => {
  const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]')
  tooltipTriggerList.forEach((tooltipTriggerEl) => {
    new Tooltip(tooltipTriggerEl)
  })
}

onMounted(loadTooltip)

const getUserTextColorStyle = () => {
  if (!profileAccountData.value) {
    return ''
  }

  const textColorType = profileAccountData?.value.display_color.type || ColorType.COLOR_BASIC
  switch (textColorType) {
    case ColorType.COLOR_BASIC:
      return { color: profileAccountData?.value.display_color.color?.color || '#000' }
    case ColorType.COLOR_GRADIENT_2:
      return {
        background: `linear-gradient(to right, ${profileAccountData?.value.display_color.color?.color1 || '#000'}, ${profileAccountData?.value.display_color.color?.color2 || '#000'})`,
        backgroundClip: 'text',
        color: 'transparent',
      }
    case ColorType.COLOR_GRADIENT_3:
      return {
        background: `linear-gradient(to right, ${profileAccountData?.value.display_color.color?.color1 || '#000'}, ${profileAccountData?.value.display_color.color?.color2 || '#000'}, ${profileAccountData?.value.display_color.color?.color3 || '#000'})`,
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

const changeInfomation = () => {
  if (
    isNullOrEmpty(editUsername.value) ||
    isNullOrEmpty(editDisplayName.value) ||
    isNullOrEmpty(editPhone.value)
  ) {
    if (isNullOrEmpty(editUsername.value)) {
      toast.warning('không được bỏ trống tên người dùng')
    }
    if (isNullOrEmpty(editDisplayName.value)) {
      toast.warning('không được bỏ trống tên hiển thị')
    }
    if (isNullOrEmpty(editPhone.value)) {
      toast.warning('không được bỏ trống số điện thoại')
    }
    return
  }

  if (!isValidAlphanumeric(editUsername.value)) {
    toast.warning('Tên người dùng chỉ được chứa chữ cái và số')
    return
  }

  if (!isValidVietnameseLocalPhoneNumber(editPhone.value)) {
    toast.warning('Số điện thoại không hợp lệ')
    return
  }

  let colorTextType
  if (textColorType.value === 'basic') {
    colorTextType = ColorType.COLOR_BASIC
  } else if (textColorType.value === 'gradient2') {
    colorTextType = ColorType.COLOR_GRADIENT_2
  } else if (textColorType.value === 'gradient3') {
    colorTextType = ColorType.COLOR_GRADIENT_3
  } else {
    colorTextType = ColorType.COLOR_RAMBOW
  }

  const access_token = localStorage.getItem('access_token')
  const refresh_token = localStorage.getItem('refresh_token')
  let body = {}

  if (!userData?.value.is_verified) {
    body = {
      refresh_token,
      username: editUsername.value,
      display_name: editDisplayName.value,
      phone: editPhone.value,
      textColorType: colorTextType,
      textBasicColor: textBasicColor.value,
      textGradient2Color1: textGradient2Color1.value,
      textGradient2Color2: textGradient2Color2.value,
      textGradient3Color1: textGradient3Color1.value,
      textGradient3Color2: textGradient3Color2.value,
      textGradient3Color3: textGradient3Color3.value,
    }
  } else {
    body = {
      refresh_token,
      username: editUsername.value,
      display_name: editDisplayName.value,
      phone: editPhone.value,
    }
  }

  fetch(`${import.meta.env.VITE_API_URL}/api/users/change-infomation`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${access_token}`,
    },
    body: JSON.stringify(body),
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
        toast.error(data.message)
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

      if (data.code == RESPONSE_CODE.COLOR_INVALID) {
        toast.warning(data.message)
        return
      }

      if (data.code === RESPONSE_CODE.CHANGE_INFORMATION_SUCCESSFUL) {
        toast.success(data.message)
        if (userData?.value.username !== editUsername.value) {
          setTimeout(() => {
            location.href = `/profile/${editUsername.value}`
          }, 1000)
        } else {
          getProfileData()
          document.getElementById('editProfileModal')?.querySelector('.btn-close')?.click()
        }
        return
      } else {
        toast.error(data.message)
      }
    })
}

const changePassword = () => {
  if (
    isNullOrEmpty(editPassword.value) ||
    isNullOrEmpty(editNewPassword.value) ||
    isNullOrEmpty(editConfirmNewPassword.value)
  ) {
    if (isNullOrEmpty(editPassword.value)) {
      toast.warning('không được bỏ trống mật khẩu hiện tại')
    }
    if (isNullOrEmpty(editNewPassword.value)) {
      toast.warning('không được bỏ trống mật khẩu mới')
    }
    if (isNullOrEmpty(editConfirmNewPassword.value)) {
      toast.warning('không được bỏ trống xác nhận mật khẩu mới')
    }
    return
  }

  if (editPassword.value === editNewPassword.value) {
    toast.warning('Mật khẩu mới phải khác mật khẩu hiện tại')
    return
  }

  if (editNewPassword.value !== editConfirmNewPassword.value) {
    toast.warning('Xác nhận mật khẩu mới phải giống mật khẩu mới')
    return
  }

  const access_token = localStorage.getItem('access_token')
  const refresh_token = localStorage.getItem('refresh_token')
  fetch(`${import.meta.env.VITE_API_URL}/api/users/change-password`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${access_token}`,
    },
    body: JSON.stringify({
      refresh_token,
      password: editPassword.value,
      new_password: editNewPassword.value,
      confirm_new_password: editConfirmNewPassword.value,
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
        toast.error(data.message)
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

      if (data.code === RESPONSE_CODE.CHANGE_PASSWORD_SUCCESSFUL) {
        toast.success(data.message)
        setTimeout(() => {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          location.reload()
        }, 1000)
      } else {
        toast.error(data.message)
      }
    })
}

let searchTimeout: ReturnType<typeof setTimeout> | null = null
watch(searchQuery, (newQuery) => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    if (!profilePostData.value) return
    if (!newQuery.trim()) {
      filteredPostData.value = profilePostData.value
    } else {
      const query = newQuery.toLowerCase()
      filteredPostData.value = profilePostData.value.filter(
        (post: any) =>
          post.title.toLowerCase().includes(query) ||
          post.summary.toLowerCase().includes(query) ||
          post.url.toLowerCase().includes(query) ||
          post.topic.topic.toLowerCase().includes(query),
      )
    }
    currentPage.value = 1
  }, 500)
})

watch(itemsPerPage, () => {
  currentPage.value = 1
})

const totalPages = computed(
  () => Math.ceil(filteredPostData.value?.length / itemsPerPage.value) || 1,
)
const paginatedPosts = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredPostData.value?.slice(start, end) || []
})

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}
</script>

<template>
  <div class="container-fluid py-5 px-4 bg-light rounded-3 shadow-sm">
    <div class="row align-items-center mb-4">
      <div class="col-md-8">
        <div class="d-flex align-items-center gap-2 mb-2">
          <h1
            v-if="!isLoading && profileAccountData"
            class="h2 fw-bold mb-0"
            :style="getUserTextColorStyle()"
          >
            {{ profileAccountData?.display_name }}
          </h1>
          <div v-else class="placeholder-glow">
            <span class="placeholder col-6" style="height: 2.5rem"></span>
          </div>
          <i
            v-if="!isLoading && profileAccountData?.is_verified"
            class="bi bi-check-circle-fill text-primary"
            style="font-size: 1.5rem"
            data-bs-toggle="tooltip"
            data-bs-placement="top"
            data-bs-title="Đã xác minh"
          ></i>
        </div>
        <h4 v-if="!isLoading && profileAccountData" class="text-muted fw-medium mb-2">
          @{{ profileAccountData?.username }}
        </h4>
        <div v-else class="placeholder-glow">
          <span class="placeholder col-4"></span>
        </div>
        <p v-if="!isLoading && profileAccountData" class="text-secondary mb-0">
          <i class="bi bi-calendar-check-fill me-2"></i>
          Tham gia vào {{ formatDate(new Date(profileAccountData?.created_at) || new Date()) }}
        </p>
        <div v-else class="placeholder-glow">
          <span class="placeholder col-5"></span>
        </div>
      </div>
      <div class="col-md-4 d-flex justify-content-md-end gap-3 mt-3 mt-md-0">
        <button
          v-if="
            !isLoading && userData?.isLogin && userData?.account?._id == profileAccountData?._id
          "
          type="button"
          class="btn btn-primary fw-medium px-4 py-2 rounded-3"
          data-bs-toggle="modal"
          data-bs-target="#editProfileModal"
        >
          Chỉnh sửa thông tin
        </button>
        <button
          v-if="
            !isLoading && userData?.isLogin && userData?.account?._id == profileAccountData?._id
          "
          type="button"
          class="btn btn-outline-primary fw-medium px-4 py-2 rounded-3"
          data-bs-toggle="modal"
          data-bs-target="#changePasswordModal"
        >
          Thay đổi mật khẩu
        </button>
        <div v-else class="placeholder-glow">
          <span class="placeholder col-4" style="height: 2.5rem"></span>
          <span class="placeholder col-4 ms-2" style="height: 2.5rem"></span>
        </div>
      </div>
    </div>

    <div class="row text-center py-4 border-top border-bottom">
      <div class="col-md-4">
        <h5 v-if="!isLoading && profileStatisticalData" class="fw-bold text-dark mb-1">
          {{ formatNumberFull(profileStatisticalData?.total_posts || 0) }}
        </h5>
        <div v-else class="placeholder-glow">
          <span class="placeholder col-3"></span>
        </div>
        <p class="text-muted mb-0">Bài viết</p>
      </div>
      <div class="col-md-4">
        <h5 v-if="!isLoading && profileStatisticalData" class="fw-bold text-dark mb-1">
          {{ formatNumberFull(profileStatisticalData?.total_comments || 0) }}
        </h5>
        <div v-else class="placeholder-glow">
          <span class="placeholder col-3"></span>
        </div>
        <p class="text-muted mb-0">Bình luận</p>
      </div>
      <div class="col-md-4">
        <h5 v-if="!isLoading && profileStatisticalData" class="fw-bold text-dark mb-1">
          {{ formatNumberFull(profileStatisticalData?.total_views || 0) }}
        </h5>
        <div v-else class="placeholder-glow">
          <span class="placeholder col-3"></span>
        </div>
        <p class="text-muted mb-0">Lượt xem</p>
      </div>
    </div>

    <div class="row mt-5">
      <div class="d-flex align-items-center mb-4">
        <h4 class="fw-semibold text-dark mb-0">Bài viết</h4>
        <div class="ms-auto col-8 col-sm-6 col-md-4 col-lg-3">
          <input
            v-model="searchQuery"
            type="text"
            class="form-control rounded-3"
            placeholder="Tìm kiếm bài viết..."
            style="width: 100%"
          />
        </div>
      </div>
      <div v-if="isLoading" class="row row-cols-1 g-4">
        <div v-for="i in 3" :key="i" class="col">
          <div class="card">
            <div class="card-body">
              <div class="placeholder-glow">
                <span class="placeholder col-6 mb-2" style="height: 1.5rem"></span>
                <span class="placeholder col-12 mb-2"></span>
                <span class="placeholder col-8"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-else-if="paginatedPosts.length" class="row row-cols-1 g-4">
        <PostCardComponent
          v-for="post in paginatedPosts"
          :key="post._id"
          :title="post.title"
          :summary="post.summary"
          :url="post.url"
          :user_display_name="post.user.display_name"
          :user_color="post.user.display_color"
          :user_username="post.user.username"
          :user_is_verified="post.user.is_verified"
          :topic_topic="post.topic.topic"
          :topic_text_color="post.topic.text_color"
          :topic_background_color="post.topic.background_color"
          :updated_at="post.updated_at"
        ></PostCardComponent>
      </div>
      <div v-else class="text-center text-muted">Không có bài viết nào phù hợp</div>
      <div class="d-flex justify-content-end align-items-center mt-4 gap-3">
        <div>
          <select v-model="itemsPerPage" class="form-select" style="width: 100px">
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="75">75</option>
            <option value="100">100</option>
          </select>
        </div>
        <nav v-if="!isLoading && filteredPostData.length" aria-label="Page navigation">
          <ul class="pagination" style="margin-bottom: 0">
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <button class="page-link" @click="changePage(currentPage - 1)">Trước</button>
            </li>
            <li
              v-for="page in totalPages"
              :key="page"
              class="page-item"
              :class="{ active: page === currentPage }"
            >
              <button class="page-link" @click="changePage(page)">{{ page }}</button>
            </li>
            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <button class="page-link" @click="changePage(currentPage + 1)">Sau</button>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <div v-if="userData?.isLogin && userData?.account?._id == profileAccountData?._id">
      <div
        class="modal fade"
        id="editProfileModal"
        tabindex="-1"
        aria-labelledby="editProfileModalLabel"
        aria-hidden="true"
      >
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content rounded-3">
            <div class="modal-header border-0 pb-0">
              <h5 class="modal-title fw-semibold text-dark" id="editProfileModalLabel">
                Chỉnh sửa thông tin cá nhân
              </h5>
              <button
                type="button"
                class="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div class="modal-body pt-3">
              <div class="mb-3">
                <label for="changeDisplayName" class="form-label text-dark fw-medium"
                  >Tên hiển thị</label
                >
                <input
                  id="changeDisplayName"
                  class="form-control rounded-3"
                  v-model="editDisplayName"
                />
              </div>
              <div class="mb-3">
                <label for="changeUserName" class="form-label text-dark fw-medium"
                  >Tên người dùng</label
                >
                <input id="changeUserName" class="form-control rounded-3" v-model="editUsername" />
              </div>
              <div class="mb-3">
                <label for="changePhone" class="form-label text-dark fw-medium"
                  >Số điện thoại</label
                >
                <input id="changePhone" class="form-control rounded-3" v-model="editPhone" />
              </div>
              <div v-if="profileAccountData?.is_verified">
                <div class="mb-3">
                  <label for="addTextColorTypeSelect" class="form-label">Loại màu chữ</label>
                  <select class="form-select" id="addTextColorTypeSelect" v-model="textColorType">
                    <option value="basic">Màu chử cơ bản</option>
                    <option value="gradient2">Màu chử gradient 2</option>
                    <option value="gradient3">Màu chử gradient 3</option>
                    <option value="rainbow">Màu chử cầu vồng</option>
                  </select>
                </div>
                <div v-if="textColorType === 'basic'" class="mb-3">
                  <label for="addTextBasicColor" class="form-label">Màu chử</label>
                  <input
                    type="color"
                    class="form-control"
                    style="height: 38px; width: 100%"
                    id="addTextBasicColor"
                    v-model="textBasicColor"
                  />
                </div>
                <div v-if="textColorType === 'gradient2'" class="mb-3">
                  <div class="row">
                    <div class="col">
                      <label for="addTextGradient2Color1" class="form-label">Màu chử 1</label>
                      <input
                        type="color"
                        class="form-control"
                        style="height: 38px; width: 100%"
                        id="addTextGradient2Color1"
                        v-model="textGradient2Color1"
                      />
                    </div>
                    <div class="col">
                      <label for="addTextGradient2Color2" class="form-label">Màu chử 2</label>
                      <input
                        type="color"
                        class="form-control"
                        style="height: 38px; width: 100%"
                        id="addTextGradient2Color2"
                        v-model="textGradient2Color2"
                      />
                    </div>
                  </div>
                </div>
                <div v-if="textColorType === 'gradient3'" class="mb-3">
                  <div class="row">
                    <div class="col">
                      <label for="addTextGradient3Color1" class="form-label">Màu chử 1</label>
                      <input
                        type="color"
                        class="form-control"
                        style="height: 38px; width: 100%"
                        id="addTextGradient3Color1"
                        v-model="textGradient3Color1"
                      />
                    </div>
                    <div class="col">
                      <label for="addTextGradient3Color2" class="form-label">Màu chử 2</label>
                      <input
                        type="color"
                        class="form-control"
                        style="height: 38px; width: 100%"
                        id="addTextGradient3Color2"
                        v-model="textGradient3Color2"
                      />
                    </div>
                    <div class="col">
                      <label for="addTextGradient3Color3" class="form-label">Màu chử 3</label>
                      <input
                        type="color"
                        class="form-control"
                        style="height: 38px; width: 100%"
                        id="addTextGradient3Color3"
                        v-model="textGradient3Color3"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer border-0 pt-0">
              <button
                type="button"
                class="btn btn-outline-secondary fw-medium px-4 py-2 rounded-3"
                data-bs-dismiss="modal"
              >
                Hủy
              </button>
              <button
                type="button"
                @click="changeInfomation"
                class="btn btn-primary fw-medium px-4 py-2 rounded-3"
              >
                Thay đổi
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        class="modal fade"
        id="changePasswordModal"
        tabindex="-1"
        aria-labelledby="changePasswordModalLabel"
        aria-hidden="true"
      >
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content rounded-3">
            <div class="modal-header border-0 pb-0">
              <h5 class="modal-title fw-semibold text-dark" id="changePasswordModalLabel">
                Thay đổi mật khẩu
              </h5>
              <button
                type="button"
                class="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div class="modal-body pt-3">
              <div class="mb-3">
                <label for="currentPassword" class="form-label text-dark fw-medium"
                  >Mật khẩu hiện tại</label
                >
                <input
                  id="currentPassword"
                  type="password"
                  class="form-control rounded-3"
                  v-model="editPassword"
                />
              </div>
              <div class="mb-3">
                <label for="newPassword" class="form-label text-dark fw-medium">Mật khẩu mới</label>
                <input
                  id="newPassword"
                  type="password"
                  class="form-control rounded-3"
                  v-model="editNewPassword"
                />
              </div>
              <div class="mb-3">
                <label for="confirmNewPassword" class="form-label text-dark fw-medium"
                  >Xác nhận mật khẩu mới</label
                >
                <input
                  id="confirmNewPassword"
                  type="password"
                  class="form-control rounded-3"
                  v-model="editConfirmNewPassword"
                />
              </div>
            </div>
            <div class="modal-footer border-0 pt-0">
              <button
                type="button"
                class="btn btn-outline-secondary fw-medium px-4 py-2 rounded-3"
                data-bs-dismiss="modal"
              >
                Hủy
              </button>
              <button
                type="button"
                @click="changePassword"
                class="btn btn-danger fw-medium px-4 py-2 rounded-3"
              >
                Thay đổi
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
