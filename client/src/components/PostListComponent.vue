<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { ref, inject, watch } from 'vue'
import { TopicType } from '../schemas/topics.shemas.ts'
import PostCardComponent from './PostCardComponent.vue'
import InfomationBarComponent from './InfomationBarComponent.vue'
import CKEditorComponent from './CKEditorComponent.vue'
import { UserType } from './schemas/users.shemas.ts'
import HTTPSTATUS from '../constants/httpStatus.constants.ts'
import { RESPONSE_CODE } from '../constants/responseCode.constants.ts'
const userData = ref<{ isLogin: boolean; account?: UserType }>()
import { isNullOrEmpty } from '../utils/string.utils.ts'
import { UserTypeEnum } from '../constants/users.constants.ts'
import { useToast } from 'vue-toastification'
import { useRouter } from 'vue-router'
const toast = useToast()
const user = inject('userData')
const router = useRouter()

const topicData = ref<TopicType[]>([])
const postData = ref<any[]>([])
const filteredPostData = ref<any[]>([])
const searchQuery = ref('')
const itemsPerPage = ref(25)
const currentPage = ref(1)
const pageSizeOptions = [25, 50, 75, 100]
const isLoading = ref(false)

watch(
  () => user.value,
  (newUser) => {
    if (newUser) {
      userData.value = newUser
    }
  },
  { immediate: true },
)

const getTopic = () => {
  isLoading.value = true
  fetch(`${import.meta.env.VITE_API_URL}/api/topics/get-topic`)
    .then((res) => {
      if (res.status === HTTPSTATUS.INTERNAL_SERVER_ERROR) {
        toast.error('Lỗi khi kết nối đến máy chủ')
        return Promise.reject()
      }
      return res.json()
    })
    .then((data) => {
      if (data.code === RESPONSE_CODE.GET_TOPIC_SUCCESSFUL) {
        topicData.value = []
        topicData.value = data.topic
        return
      } else {
        toast.error(data.message)
      }
    })
    .finally(() => {
      isLoading.value = false
    })
}

getTopic()

const create = () => {
  if (
    isNullOrEmpty(addTopic.value) ||
    isNullOrEmpty(addTitle.value) ||
    isNullOrEmpty(addContent.value)
  ) {
    if (isNullOrEmpty(addTopic.value)) {
      toast.warning('Không được để trống chủ đề của bài viết')
    }
    if (isNullOrEmpty(addTitle.value)) {
      toast.warning('Không được để trống tiêu đề của bài viết')
    }
    if (isNullOrEmpty(addContent.value)) {
      toast.warning('Không được để trống nội dung của bài viết')
    }
    return
  }

  const access_token = localStorage.getItem('access_token')
  const refresh_token = localStorage.getItem('refresh_token')

  fetch(`${import.meta.env.VITE_API_URL}/api/posts/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${access_token}`,
    },
    body: JSON.stringify({
      refresh_token,
      topic_id: addTopic.value,
      title: addTitle.value,
      content: addContent.value,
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
        router.push('/')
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

      if (data.code === RESPONSE_CODE.CREATE_POST_SUCCESSFUL) {
        isLoading.value = true
        addTopic.value = ''
        addTitle.value = ''
        addContent.value = ''
        getPost()
        toast.success(data.message)
        document.getElementById('postModal')?.querySelector('.btn-close')?.click()
        return
      } else {
        toast.error(data.message)
      }
    })
    .finally(() => {
      isLoading.value = false
    })
}

const getPost = () => {
  isLoading.value = true
  fetch(`${import.meta.env.VITE_API_URL}/api/posts/get-post`)
    .then((res) => {
      if (res.status === HTTPSTATUS.INTERNAL_SERVER_ERROR) {
        toast.error('Lỗi khi kết nối đến máy chủ')
        return Promise.reject()
      }
      return res.json()
    })
    .then((data) => {
      if (data.code === RESPONSE_CODE.GET_POST_SUCCESSFUL) {
        postData.value = []
        postData.value = data.posts
        searchPosts()
        return
      } else {
        toast.error(data.message)
      }
    })
    .finally(() => {
      isLoading.value = false
    })
}

const searchPosts = () => {
  if (isNullOrEmpty(searchQuery.value)) {
    filteredPostData.value = postData.value
  } else {
    const query = searchQuery.value.toLowerCase()
    filteredPostData.value = postData.value.filter(
      (post) =>
        post.title.toLowerCase().includes(query) ||
        post.summary.toLowerCase().includes(query) ||
        post.url.toLowerCase().includes(query) ||
        post.topic.topic.toLowerCase().includes(query),
    )
  }
  currentPage.value = 1
}

const debouncedSearch = ref<ReturnType<typeof setTimeout> | null>(null)
watch(
  searchQuery,
  () => {
    if (debouncedSearch.value) {
      clearTimeout(debouncedSearch.value)
    }
    debouncedSearch.value = setTimeout(() => {
      searchPosts()
    }, 500)
  },
  { immediate: true },
)

watch([itemsPerPage, postData], () => {
  searchPosts()
})

const paginatedPosts = () => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredPostData.value.slice(start, end)
}

const totalPages = () => Math.ceil(filteredPostData.value.length / itemsPerPage.value)

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages()) {
    currentPage.value = page
  }
}

getPost()
const addTopic = ref('')
const addTitle = ref('')
const addContent = ref('')
</script>

<template>
  <div class="container-fluid">
    <div class="row p-3">
      <div class="row g-3">
        <h1 class="h1">
          Bài viết
          <div class="float-end d-flex gap-2 align-items-center">
            <input
              v-model="searchQuery"
              type="text"
              class="form-control"
              placeholder="Tìm kiếm bài viết..."
              style="width: 200px"
            />
            <button
              v-if="userData?.isLogin && userData?.account?.user_type !== UserTypeEnum.UNVERIFIED"
              class="btn btn-primary"
              data-bs-toggle="modal"
              data-bs-target="#postModal"
            >
              <span class="d-none d-sm-block">Đăng bài</span>
              <span class="d-block d-sm-none"><i class="bi bi-file-earmark-plus"></i></span>
            </button>
          </div>
        </h1>
        <div class="col-12 col-md-9">
          <div class="row row-cols-1 g-3">
            <template v-if="isLoading">
              <div class="card" v-for="i in 3" :key="i">
                <div class="card-body">
                  <div class="placeholder-glow">
                    <div class="placeholder col-6 mb-3" style="height: 24px"></div>
                    <div class="placeholder col-12 mb-2" style="height: 16px"></div>
                    <div class="placeholder col-12 mb-2" style="height: 16px"></div>
                    <div class="placeholder col-8" style="height: 16px"></div>
                  </div>
                </div>
              </div>
            </template>
            <template v-else-if="filteredPostData.length === 0">
              <div class="text-center" style="padding: 40px 0; color: #6c757d; font-size: 18px">
                Không có bài viết
              </div>
            </template>
            <template v-else>
              <PostCardComponent
                v-for="post in paginatedPosts()"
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
            </template>
          </div>
          <div class="d-flex justify-content-end align-items-center mt-3 gap-3">
            <select v-model="itemsPerPage" class="form-select" style="width: 100px; height: 38px">
              <option v-for="size in pageSizeOptions" :value="size" :key="size">
                {{ size }}
              </option>
            </select>
            <nav>
              <ul class="pagination" style="margin-bottom: 0">
                <li class="page-item" :class="{ disabled: currentPage === 1 }">
                  <a class="page-link" href="#" @click.prevent="changePage(currentPage - 1)">
                    <span aria-hidden="true"><i class="bi bi-arrow-left"></i></span>
                  </a>
                </li>
                <li
                  class="page-item"
                  v-for="page in totalPages()"
                  :key="page"
                  :class="{ active: currentPage === page }"
                >
                  <a class="page-link" href="#" @click.prevent="changePage(page)">
                    {{ page }}
                  </a>
                </li>
                <li class="page-item" :class="{ disabled: currentPage === totalPages() }">
                  <a class="page-link" href="#" @click.prevent="changePage(currentPage + 1)">
                    <span aria-hidden="true"><i class="bi bi-arrow-right"></i></span>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
        <div class="col-12 col-md-3">
          <InfomationBarComponent></InfomationBarComponent>
        </div>
      </div>
    </div>

    <div
      v-if="userData?.isLogin && userData?.account?.user_type !== UserTypeEnum.UNVERIFIED"
      class="modal fade"
      id="postModal"
      tabindex="-1"
      aria-labelledby="postModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="postModalLabel">Đăng bài viết</h5>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body">
            <form>
              <div class="mb-3">
                <label for="postTopic" class="form-label">Chủ đề</label>
                <select class="form-select" id="postTopic" v-model="addTopic">
                  <option selected disabled>Chọn chủ đề</option>
                  <option v-for="topic in topicData" :key="topic._id" :value="topic._id">
                    {{ topic.topic }}
                  </option>
                </select>
              </div>
              <div class="mb-3">
                <label for="postTitle" class="form-label">Tiêu đề</label>
                <input
                  v-model="addTitle"
                  type="text"
                  class="form-control"
                  id="postTitle"
                  placeholder="Nhập tiêu đề bài viết"
                />
              </div>
              <div class="mb-3">
                <label class="form-label">Nội dung</label>
                <CKEditorComponent v-model="addContent"></CKEditorComponent>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Hủy</button>
            <button type="button" class="btn btn-primary" @click="create">Đăng bài</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
