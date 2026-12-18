<script setup>
import { ref, watch, onMounted } from 'vue';
import { dangqianJuese } from '../peizhi/jueseZidian';
import { huoquPiciLiebiao, huoquSuyuan } from '../api/suyuanApi';
import { syGeshihuaShijian, syJianxieHash } from '../gongju/syGeshihua';
import { shuaxinBanben } from '../gongju/syShuaxinTongzhi';
import SyTishi from '../components/SyTishi.vue';

const piciShuru = ref('');
const jieguo = ref(null);
const cuowu = ref('');
const jiazai = ref(false);

const piciLiebiao = ref([]);
const liebiaoJiazai = ref(false);

async function jiazaiPici() {
    liebiaoJiazai.value = true;
    try {
        const shuju = await huoquPiciLiebiao();
        piciLiebiao.value = shuju.pici || [];
    } catch (e) {
        cuowu.value = e.message;
    } finally {
        liebiaoJiazai.value = false;
    }
}

async function chaxun(pici = piciShuru.value) {
    const mubiao = String(pici || '').trim();
    if (!mubiao) {
        cuowu.value = '先填批次号';
        return;
    }
    piciShuru.value = mubiao;
    cuowu.value = '';
    jiazai.value = true;
    jieguo.value = null;
    try {
        jieguo.value = await huoquSuyuan(mubiao);
    } catch (e) {
        cuowu.value = e.message;
    } finally {
        jiazai.value = false;
    }
}

function qingkong() {
    jieguo.value = null;
    piciShuru.value = '';
    cuowu.value = '';
}

watch([dangqianJuese, shuaxinBanben], () => {
    jieguo.value = null;
    cuowu.value = '';
    jiazaiPici();
});

onMounted(jiazaiPici);
</script>

<template>
    <div>
        <div class="sy-kuai">
            <div class="sy-kuai-tou">
                <h2>按批次溯源</h2>
                <p>输入批次号，按上链顺序查看食材从登记到出库的全部记录</p>
            </div>
            <div class="sy-sousuo">
                <input v-model="piciShuru" placeholder="批次号，如 PC-20261207-001" @keyup.enter="chaxun()" />
                <button class="sy-btn" :disabled="jiazai" @click="chaxun()">{{ jiazai ? '查询中' : '查询' }}</button>
                <button v-if="jieguo" class="sy-btn sy-btn-qing" @click="qingkong">返回列表</button>
            </div>
            <SyTishi leixing="cuowu" :wenben="cuowu" />
        </div>

        <div v-if="jieguo" class="sy-kuai">
            <div class="sy-kuai-tou">
                <h2>批次 {{ jieguo.pici }}</h2>
                <span class="sy-zhuangtai" :class="jieguo.lianJiaoyan.valid ? 'zhengchang' : 'yichang'">
                    {{ jieguo.lianJiaoyan.valid ? '整链校验通过' : '整链校验异常' }}
                </span>
            </div>

            <table class="sy-miaoshu">
                <tbody>
                    <tr>
                        <th>食材</th>
                        <td>{{ jieguo.shangpin ? jieguo.shangpin.mingcheng : '未登记' }}</td>
                        <th>类别</th>
                        <td>{{ jieguo.shangpin ? jieguo.shangpin.pinlei : '-' }}</td>
                    </tr>
                    <tr>
                        <th>规格</th>
                        <td>{{ jieguo.shangpin && jieguo.shangpin.guige ? jieguo.shangpin.guige : '-' }}</td>
                        <th>生产厂家</th>
                        <td>{{ jieguo.shangpin && jieguo.shangpin.shengchanChangjia ? jieguo.shangpin.shengchanChangjia : '-' }}</td>
                    </tr>
                    <tr>
                        <th>记录数</th>
                        <td>{{ jieguo.jishu }} 条</td>
                        <th>校验结果</th>
                        <td>{{ jieguo.lianJiaoyan.reason }}</td>
                    </tr>
                </tbody>
            </table>

            <ol class="sy-liucheng">
                <li v-for="xiang in jieguo.jilu" :key="xiang.qukuaiHaoma">
                    <div class="sy-liucheng-tou">
                        <strong>{{ xiang.danjuMingcheng || '食材登记' }}</strong>
                        <span>{{ xiang.jueseMingcheng || xiang.juese }}</span>
                        <span>{{ syGeshihuaShijian(xiang.qukuaiShijian) }}</span>
                        <span>区块 #{{ xiang.qukuaiHaoma }}</span>
                    </div>
                    <div class="sy-liucheng-nei">
                        <span v-if="xiang.yewu.shangpinMingcheng">食材 {{ xiang.yewu.shangpinMingcheng }}</span>
                        <span v-if="xiang.yewu.shuliang !== null && xiang.yewu.shuliang !== undefined">
                            数量 {{ xiang.yewu.shuliang }}{{ xiang.yewu.danwei || '' }}
                        </span>
                        <span v-if="xiang.yewu.gongyingshang">供应商 {{ xiang.yewu.gongyingshang }}</span>
                        <span v-if="xiang.yewu.jianyanJieguo">检验 {{ xiang.yewu.jianyanJieguo }}</span>
                        <span v-if="xiang.yewu.jianyanBaogaoHao">报告 {{ xiang.yewu.jianyanBaogaoHao }}</span>
                        <span v-if="xiang.yewu.beizhu">备注 {{ xiang.yewu.beizhu }}</span>
                        <span v-if="xiang.leixing === 'shangpin'">类别 {{ xiang.yewu.pinlei }}</span>
                    </div>
                    <div class="sy-hash">{{ syJianxieHash(xiang.qukuaiHash) }}</div>
                </li>
            </ol>
        </div>

        <div v-else class="sy-kuai">
            <div class="sy-kuai-tou">
                <h2>批次列表</h2>
                <button class="sy-btn sy-btn-qing" @click="jiazaiPici">刷新</button>
            </div>
            <div v-if="liebiaoJiazai" class="sy-kong">加载中</div>
            <div v-else-if="piciLiebiao.length === 0" class="sy-kong">还没有上链记录，先去「流转录入」登记一条</div>
            <table v-else class="sy-biaoge">
                <thead>
                    <tr>
                        <th>批次号</th>
                        <th>食材</th>
                        <th>记录</th>
                        <th>已办单据</th>
                        <th>最近更新</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="xiang in piciLiebiao" :key="xiang.pici">
                        <td class="sy-daima">{{ xiang.pici }}</td>
                        <td>{{ xiang.shangpinMingcheng || xiang.shangpinId || '-' }}</td>
                        <td>{{ xiang.jiluShu }} 条</td>
                        <td>{{ xiang.danjuLeixing.map((x) => x.mingcheng).join(' / ') }}</td>
                        <td>{{ syGeshihuaShijian(xiang.zuixinShijian) }}</td>
                        <td><button class="sy-lianjie" @click="chaxun(xiang.pici)">查看</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>
