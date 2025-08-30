<script setup lang="ts">
import { ref, inject, watch } from 'vue'
const userData = ref<{ isLogin: boolean; account?: UserType }>()
import { UserRoleEnum } from '../constants/users.constants.ts'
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
</script>

<template>
  <div
    class="d-flex flex-column bg-dark text-white vh-100 overflow-y-auto"
    style="width: min(280px, 85vw); box-shadow: 2px 0 5px rgba(0, 0, 0, 0.3)"
  >
    <router-link to="/" class="text-decoration-none text-center mb-4">
      <h3 class="my-4 fs-3 fw-bold text-white" style="letter-spacing: 1px">Khoa's Blog</h3>
    </router-link>
    <ul class="nav flex-column flex-grow-1">
      <li class="nav-item" v-if="userData?.account.user_role == UserRoleEnum.ADMINISTRATOR">
        <router-link
          to="/management/topics"
          class="nav-link text-white rounded py-2 px-3 mb-2"
          style="transition: all 0.3s ease"
          :class="{ 'bg-primary text-white': $route.path === '/management/topics' }"
          aria-current="page"
          aria-label="Quản lý chủ đề"
          >Quản lý chủ đề</router-link
        >
      </li>
      <li class="nav-item" v-if="userData?.account.user_role == UserRoleEnum.ADMINISTRATOR">
        <router-link
          to="/management"
          class="nav-link text-white rounded py-2 px-3 mb-2"
          style="transition: all 0.3s ease"
          :class="{ 'bg-primary text-white': $route.path === '/management' }"
          aria-label="Quản lý bài viết"
          >Quản lý bài viết</router-link
        >
      </li>
    </ul>
    <ul class="nav flex-column pb-3">
      <li class="nav-item dropdown">
        <button
          class="btn btn-outline-light fw-bold d-flex align-items-center w-100 text-start py-2 px-3 rounded mb-2 dropdown-toggle"
          type="button"
          id="dropdownUserButton"
          data-bs-toggle="dropdown"
          aria-expanded="false"
          style="
            border: 1px solid #ffffff33;
            color: #fff;
            transition: all 0.3s ease;
            background-color: transparent;
          "
          aria-label="User menu for Khoa"
        >
          <i class="bi bi-person me-2" style="font-size: 1.2rem"></i>
          <span style="text-overflow: ellipsis; overflow: hidden; white-space: nowrap">{{
            userData?.account.display_name
          }}</span>
        </button>
        <ul
          class="dropdown-menu bg-dark border border-secondary w-100"
          style="box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2)"
          aria-labelledby="dropdownUserButton"
        >
          <li>
            <router-link
              :to="`/profile/${userData?.account.username}`"
              class="dropdown-item text-white py-2 px-3"
              style="transition: all 0.3s ease"
              :class="{
                'bg-primary text-white': $route.path === `/profile/${userData?.account.username}`,
              }"
              aria-label="Go to your profile"
              >Hồ sơ của bạn</router-link
            >
          </li>
          <li>
            <router-link
              to="/management"
              class="dropdown-item text-white py-2 px-3"
              style="transition: all 0.3s ease"
              :class="{ 'bg-primary text-white': $route.path === '/management' || $route.path === '/management/posts' || $route.path === '/management/topics' }"
              aria-label="Go to management"
              >Quản lý</router-link
            >
          </li>
          <li><hr class="dropdown-divider border-secondary" style="margin: 0.5rem 0" /></li>
          <li>
            <router-link
              to="/logout"
              class="dropdown-item text-white py-2 px-3"
              style="transition: all 0.3s ease"
              aria-label="Log out"
              >Đăng xuất</router-link
            >
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>
