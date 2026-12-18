<script setup>
import { computed } from 'vue';
import { JUE_SE_ZIDIAN, suoyouJuese, dangqianJuese, qiehuanJuese } from './peizhi/jueseZidian';

const peizhi = computed(() => JUE_SE_ZIDIAN[dangqianJuese.value]);

const daohang = [
    { lujing: '/suyuan', mingcheng: '溯源查询' },
    { lujing: '/liuzhuan', mingcheng: '流转录入' },
    { lujing: '/jiedian', mingcheng: '节点监控' }
];
</script>

<template>
    <div class="sy-zhengti">
        <header class="sy-toubu">
            <div class="sy-toubu-nei">
                <div class="sy-biaoti">
                    <h1>学校食堂食品溯源系统</h1>
                    <span>区块链存证 · 供应商 / 食堂 / 学校监管</span>
                </div>
                <div class="sy-juese-qiehuan">
                    <button
                        v-for="juese in suoyouJuese"
                        :key="juese"
                        :class="{ xuanzhong: dangqianJuese === juese }"
                        @click="qiehuanJuese(juese)"
                    >
                        {{ JUE_SE_ZIDIAN[juese].mingcheng }}
                    </button>
                </div>
            </div>
            <div class="sy-xinxi-tiao">
                <span>{{ peizhi.mingcheng }}</span>
                <span>{{ peizhi.jianjie }}</span>
                <span>{{ peizhi.apiDizhi }}</span>
            </div>
        </header>

        <nav class="sy-daohang">
            <RouterLink v-for="xiang in daohang" :key="xiang.lujing" :to="xiang.lujing">
                {{ xiang.mingcheng }}
            </RouterLink>
        </nav>

        <main class="sy-neirong">
            <RouterView />
        </main>

        <footer class="sy-yebu">学校食堂食品溯源系统 · 区块链节点与业务后端演示</footer>
    </div>
</template>
