<script setup>
defineProps({
    leixing: { type: String, default: 'chenggong' },
    wenben: { type: String, default: '' }
});
</script>

<template>
    <p v-if="wenben" class="sy-tishi" :class="leixing">{{ wenben }}</p>
</template>

<style scoped>
.sy-tishi {
    margin: 12px 0 0;
    padding: 8px 12px;
    font-size: 13px;
    border: 1px solid;
    border-radius: 3px;
}

.sy-tishi.chenggong {
    color: #1f6b45;
    background: #f2faf5;
    border-color: #c6e5d3;
}

.sy-tishi.cuowu {
    color: #a12b2b;
    background: #fdf4f4;
    border-color: #efc9c9;
}
</style>
