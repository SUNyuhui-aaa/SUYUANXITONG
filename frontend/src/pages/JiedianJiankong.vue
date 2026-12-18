<script setup>
import { ref, watch, onMounted } from 'vue';
import { dangqianJuese } from '../peizhi/jueseZidian';
import { huoquJiedianXinxi, huoquQukuai } from '../api/jiedianApi';
import { syGeshihuaShijian, syJianxieHash } from '../gongju/syGeshihua';
import { shuaxinBanben } from '../gongju/syShuaxinTongzhi';
import SyTishi from '../components/SyTishi.vue';

const xinxi = ref(null);
const qukuaiLiebiao = ref([]);
const cuowu = ref('');
const jiazai = ref(false);
const zhankai = ref(null);

async function jiazaiShuju() {
    jiazai.value = true;
    cuowu.value = '';
    try {
        const [jiedianXinxi, qukuaiShuju] = await Promise.all([huoquJiedianXinxi(), huoquQukuai()]);
        xinxi.value = jiedianXinxi;
        qukuaiLiebiao.value = (qukuaiShuju.qukuai || []).slice().reverse();
    } catch (e) {
        cuowu.value = e.message;
    } finally {
        jiazai.value = false;
    }
}

function qiehuan(index) {
    zhankai.value = zhankai.value === index ? null : index;
}

watch([dangqianJuese, shuaxinBanben], () => {
    zhankai.value = null;
    jiazaiShuju();
});

onMounted(jiazaiShuju);
</script>

<template>
    <div>
        <div class="sy-kuai">
            <div class="sy-kuai-tou">
                <h2>节点状态</h2>
                <button class="sy-btn sy-btn-qing" @click="jiazaiShuju">刷新</button>
            </div>
            <SyTishi leixing="cuowu" :wenben="cuowu" />

            <table v-if="xinxi" class="sy-miaoshu">
                <tbody>
                    <tr>
                        <th>当前身份</th>
                        <td>{{ xinxi.dangqianJuese.mingcheng }}</td>
                        <th>节点角色</th>
                        <td>{{ xinxi.jiedian.juese }}</td>
                    </tr>
                    <tr>
                        <th>链高度</th>
                        <td>{{ xinxi.jiedian.gaodu }} 个区块</td>
                        <th>P2P 连接</th>
                        <td>{{ xinxi.jiedian.lianjie }} 个</td>
                    </tr>
                    <tr>
                        <th>整链校验</th>
                        <td :class="xinxi.jiaoyan.valid ? 'sy-lv' : 'sy-hong'">
                            {{ xinxi.jiaoyan.valid ? '通过' : '异常' }}
                        </td>
                        <th>校验说明</th>
                        <td>{{ xinxi.jiaoyan.reason }}</td>
                    </tr>
                    <tr>
                        <th>最新哈希</th>
                        <td colspan="3" class="sy-daima">{{ xinxi.jiedian.zuixinHash }}</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="sy-kuai">
            <div class="sy-kuai-tou">
                <h2>区块列表</h2>
                <p>点一行展开区块内容</p>
            </div>
            <div v-if="jiazai" class="sy-kong">加载中</div>
            <div v-else-if="qukuaiLiebiao.length === 0" class="sy-kong">还没有区块</div>
            <table v-else class="sy-biaoge sy-qukuai-biao">
                <thead>
                    <tr>
                        <th>高度</th>
                        <th>类型</th>
                        <th>哈希</th>
                        <th>时间</th>
                    </tr>
                </thead>
                <tbody>
                    <template v-for="qukuai in qukuaiLiebiao" :key="qukuai.index">
                        <tr class="sy-keDian" @click="qiehuan(qukuai.index)">
                            <td>#{{ qukuai.index }}</td>
                            <td>
                                {{ qukuai.index === 0 ? '创世区块' : qukuai.data.leixing === 'shangpin' ? '食材登记' : '单据存证' }}
                            </td>
                            <td class="sy-daima">{{ syJianxieHash(qukuai.hash) }}</td>
                            <td>{{ syGeshihuaShijian(qukuai.timestamp) }}</td>
                        </tr>
                        <tr v-if="zhankai === qukuai.index">
                            <td colspan="4" class="sy-qukuai-xq">
                                <div>previousHash：{{ qukuai.previousHash }}</div>
                                <div>nonce：{{ qukuai.nonce }}</div>
                                <pre>{{ JSON.stringify(qukuai.data, null, 2) }}</pre>
                            </td>
                        </tr>
                    </template>
                </tbody>
            </table>
        </div>
    </div>
</template>
