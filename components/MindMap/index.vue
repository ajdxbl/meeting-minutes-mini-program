<template>
  <view>
    <web-view :src="webViewUrl"></web-view>
  </view>
</template>

<script setup>
import { ref } from "vue";
const webViewUrl = ref("file:///E:/work/projects/11mobile/meeting/public/mindmap.html"); // 部署到服务器后换成线上地址
</script>
