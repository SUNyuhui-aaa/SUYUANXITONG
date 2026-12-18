import { createRouter, createWebHistory } from 'vue-router';
import SuyuanChaxun from '../pages/SuyuanChaxun.vue';
import LiuzhuanLuru from '../pages/LiuzhuanLuru.vue';
import JiedianJiankong from '../pages/JiedianJiankong.vue';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', redirect: '/suyuan' },
        { path: '/suyuan', name: 'suyuan', component: SuyuanChaxun, meta: { biaoti: '溯源查询' } },
        { path: '/liuzhuan', name: 'liuzhuan', component: LiuzhuanLuru, meta: { biaoti: '流转录入' } },
        { path: '/jiedian', name: 'jiedian', component: JiedianJiankong, meta: { biaoti: '节点监控' } }
    ]
});

export default router;
