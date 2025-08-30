<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { ref } from 'vue'
import HTTPSTATUS from '../constants/httpStatus.constants.ts'
import { RESPONSE_CODE } from '../constants/responseCode.constants.ts'
import { TopicType } from '../schemas/topics.shemas.ts'
import { useToast } from 'vue-toastification'
import { formatNumberFull } from '../utils/number.utils.ts'
const toast = useToast()

const topicData = ref<TopicType[]>([])
const statisticalData = ref<any>()

const getTopic = () => {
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
}

const getStatistical = () => {
  fetch(`${import.meta.env.VITE_API_URL}/api/posts/get-statistical`)
    .then((res) => {
      if (res.status === HTTPSTATUS.INTERNAL_SERVER_ERROR) {
        toast.error('Lỗi khi kết nối đến máy chủ')
        return Promise.reject()
      }
      return res.json()
    })
    .then((data) => {
      if (data.code === RESPONSE_CODE.GET_POST_SUCCESSFUL) {
        statisticalData.value = data.statistical
        return
      } else {
        toast.error(data.message)
      }
    })
}

getTopic()
getStatistical()
</script>

<template>
  <div class="card">
    <h5 class="px-3 mt-2">Chủ đề</h5>
    <div>
      <ul class="list-group list-group-flush">
        <li class="list-group-item border-0" v-for="topic in topicData" :key="topic._id">
          <a href="#" class="text-decoration-none text-black">{{ topic.topic }}</a>
          <span class="badge rounded-pill text-bg-primary float-end align-middle">{{
            topic.total_posts
          }}</span>
        </li>
      </ul>
    </div>
  </div>
  <div class="card mt-3">
    <h5 class="px-3 mt-2">Thống kê</h5>
    <div>
      <ul class="list-group list-group-flush">
        <li class="list-group-item border-0">
          <span>Bài viết</span>
          <span class="badge rounded-pill text-bg-primary float-end align-middle">{{
            formatNumberFull(statisticalData?.total_posts || 0)
          }}</span>
        </li>
        <li class="list-group-item border-0">
          <span>Thành viên</span>
          <span class="badge rounded-pill text-bg-primary float-end align-middle">{{
            formatNumberFull(statisticalData?.total_users || 0)
          }}</span>
        </li>
        <li class="list-group-item border-0 mb-2">
          <span>Bình luận</span>
          <span class="badge rounded-pill text-bg-primary float-end align-middle">{{
            formatNumberFull(statisticalData?.total_comments || 0)
          }}</span>
        </li>
        <li class="list-group-item border-0 mb-2">
          <span>Lượt xem</span>
          <span class="badge rounded-pill text-bg-primary float-end align-middle">{{
            formatNumberFull(statisticalData?.total_views || 0)
          }}</span>
        </li>
      </ul>
    </div>
  </div>
  <div class="card mt-3">
    <h5 class="px-3 mt-2">Giới thiệu</h5>
    <p class="px-3">
      Chào mừng bạn đến với blog của tôi! Tôi là Khoa, một nhà phát triển web đam mê chia sẻ kiến
      thức và kinh nghiệm trong lĩnh vực lập trình. Tại đây, bạn sẽ tìm thấy những bài viết chuyên
      sâu về <b>lập trình web</b>, đặc biệt là các framework và thư viện phổ biến như <b>Vue.js</b>,
      cùng với những <b>thủ thuật và kinh nghiệm thực tế</b> giúp bạn nâng cao kỹ năng. Hy vọng
      những chia sẻ này sẽ hữu ích cho hành trình phát triển của bạn!
    </p>
  </div>
</template>
