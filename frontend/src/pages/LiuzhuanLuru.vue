<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { JUE_SE_ZIDIAN, dangqianJuese } from '../peizhi/jueseZidian';
import { tijiaoShangpin } from '../api/shangpinApi';
import { huoquDanzheng, tijiaoDanzheng } from '../api/danzhengApi';
import { syGeshihuaShijian } from '../gongju/syGeshihua';
import { tongzhiShuaxin } from '../gongju/syShuaxinTongzhi';
import SyTishi from '../components/SyTishi.vue';

const peizhi = computed(() => JUE_SE_ZIDIAN[dangqianJuese.value]);

const kongShangpin = () => ({
    id: '',
    mingcheng: '',
    pinlei: '',
    guige: '',
    danwei: '',
    shengchanChangjia: '',
    baozhiqi: '',
    jianyanBaogao: ''
});

const kongDanju = () => ({
    danjuLeixing: peizhi.value.keYongDanju[0].leixing,
    pici: '',
    shangpinId: '',
    shangpinMingcheng: '',
    shuliang: '',
    danwei: '',
    gongyingshang: '',
    jianyanJieguo: '',
    jianyanBaogaoHao: '',
    beizhu: ''
});

const shangpinBiaodan = ref(kongShangpin());
const danjuBiaodan = ref(kongDanju());
const shangpinTishi = ref({ leixing: 'cuowu', wenben: '' });
const danjuTishi = ref({ leixing: 'cuowu', wenben: '' });
const tigaoZhong = ref(false);

const zuijinDanju = ref([]);
const liebiaoJiazai = ref(false);

const xuYaoJianyan = computed(() => ['jianyan', 'jianguan'].includes(danjuBiaodan.value.danjuLeixing));

async function jiazaiZuijin() {
    liebiaoJiazai.value = true;
    try {
        const shuju = await huoquDanzheng();
        zuijinDanju.value = (shuju.danzheng || []).slice(0, 10);
    } catch (e) {
        danjuTishi.value = { leixing: 'cuowu', wenben: e.message };
    } finally {
        liebiaoJiazai.value = false;
    }
}

async function tijiaoShangpinBiaodan() {
    shangpinTishi.value = { leixing: 'cuowu', wenben: '' };
    tigaoZhong.value = true;
    try {
        const shuju = await tijiaoShangpin(shangpinBiaodan.value);
        shangpinTishi.value = {
            leixing: 'chenggong',
            wenben: `已登记「${shangpinBiaodan.value.mingcheng}」，写入区块 #${shuju.qukuai.index}`
        };
        shangpinBiaodan.value = kongShangpin();
        tongzhiShuaxin();
        await jiazaiZuijin();
    } catch (e) {
        shangpinTishi.value = { leixing: 'cuowu', wenben: e.message };
    } finally {
        tigaoZhong.value = false;
    }
}

async function tijiaoDanjuBiaodan() {
    danjuTishi.value = { leixing: 'cuowu', wenben: '' };
    tigaoZhong.value = true;
    try {
        const shuju = await tijiaoDanzheng(danjuBiaodan.value);
        danjuTishi.value = {
            leixing: 'chenggong',
            wenben: `${shuju.danjuMingcheng}已上链，写入区块 #${shuju.qukuai.index}`
        };
        danjuBiaodan.value = {
            ...kongDanju(),
            pici: danjuBiaodan.value.pici,
            shangpinId: danjuBiaodan.value.shangpinId,
            shangpinMingcheng: danjuBiaodan.value.shangpinMingcheng
        };
        tongzhiShuaxin();
        await jiazaiZuijin();
    } catch (e) {
        danjuTishi.value = { leixing: 'cuowu', wenben: e.message };
    } finally {
        tigaoZhong.value = false;
    }
}

watch(dangqianJuese, () => {
    shangpinBiaodan.value = kongShangpin();
    danjuBiaodan.value = kongDanju();
    shangpinTishi.value = { leixing: 'cuowu', wenben: '' };
    danjuTishi.value = { leixing: 'cuowu', wenben: '' };
    jiazaiZuijin();
});

onMounted(jiazaiZuijin);
</script>

<template>
    <div>
        <div class="sy-kuai">
            <div class="sy-kuai-tou">
                <h2>食材登记</h2>
                <p>登记后，送货、验收、出库都可以按食材编号关联</p>
            </div>

            <template v-if="peizhi.keDengjiShangpin">
                <form class="sy-biaodan" @submit.prevent="tijiaoShangpinBiaodan">
                    <div class="sy-hang">
                        <label>食材编号<input v-model.trim="shangpinBiaodan.id" required placeholder="SP-001" /></label>
                        <label>名称<input v-model.trim="shangpinBiaodan.mingcheng" required placeholder="西红柿" /></label>
                        <label>类别<input v-model.trim="shangpinBiaodan.pinlei" required placeholder="蔬菜" /></label>
                    </div>
                    <div class="sy-hang">
                        <label>规格<input v-model.trim="shangpinBiaodan.guige" placeholder="500g/份" /></label>
                        <label>单位<input v-model.trim="shangpinBiaodan.danwei" placeholder="kg" /></label>
                        <label>生产厂家<input v-model.trim="shangpinBiaodan.shengchanChangjia" placeholder="绿源蔬菜基地" /></label>
                    </div>
                    <div class="sy-hang">
                        <label>保质期<input v-model.trim="shangpinBiaodan.baozhiqi" placeholder="7天" /></label>
                        <label>检验报告编号<input v-model.trim="shangpinBiaodan.jianyanBaogao" placeholder="JY-2026-1207" /></label>
                    </div>
                    <div class="sy-anniu-hang">
                        <button type="submit" class="sy-btn" :disabled="tigaoZhong">登记上链</button>
                    </div>
                </form>
                <SyTishi :leixing="shangpinTishi.leixing" :wenben="shangpinTishi.wenben" />
            </template>
            <div v-else class="sy-tishi-hui">当前身份是食堂，不负责食材登记，请切换到供应商或学校监管。</div>
        </div>

        <div class="sy-kuai">
            <div class="sy-kuai-tou">
                <h2>单据录入</h2>
                <p>{{ peizhi.mingcheng }}可提交：{{ peizhi.keYongDanju.map((x) => x.mingcheng).join('、') }}</p>
            </div>

            <form class="sy-biaodan" @submit.prevent="tijiaoDanjuBiaodan">
                <div class="sy-hang">
                    <label>
                        单据类型
                        <select v-model="danjuBiaodan.danjuLeixing" required>
                            <option v-for="xiang in peizhi.keYongDanju" :key="xiang.leixing" :value="xiang.leixing">
                                {{ xiang.mingcheng }}
                            </option>
                        </select>
                    </label>
                    <label>批次号<input v-model.trim="danjuBiaodan.pici" required placeholder="PC-20261207-001" /></label>
                    <label>食材编号<input v-model.trim="danjuBiaodan.shangpinId" placeholder="SP-001" /></label>
                </div>
                <div class="sy-hang">
                    <label>食材名称<input v-model.trim="danjuBiaodan.shangpinMingcheng" placeholder="西红柿" /></label>
                    <label>数量<input v-model.number="danjuBiaodan.shuliang" type="number" min="0" step="0.01" placeholder="120" /></label>
                    <label>单位<input v-model.trim="danjuBiaodan.danwei" placeholder="kg" /></label>
                    <label>供应商<input v-model.trim="danjuBiaodan.gongyingshang" placeholder="绿源蔬菜配送" /></label>
                </div>
                <div v-if="xuYaoJianyan" class="sy-hang">
                    <label>
                        检验结论
                        <select v-model="danjuBiaodan.jianyanJieguo">
                            <option value="">未填写</option>
                            <option value="合格">合格</option>
                            <option value="不合格">不合格</option>
                        </select>
                    </label>
                    <label>报告编号<input v-model.trim="danjuBiaodan.jianyanBaogaoHao" placeholder="JY-2026-1207" /></label>
                </div>
                <label class="sy-kuan">备注<textarea v-model.trim="danjuBiaodan.beizhu" rows="2" placeholder="储存条件、验收情况等"></textarea></label>
                <div class="sy-anniu-hang">
                    <button type="submit" class="sy-btn" :disabled="tigaoZhong">签名上链</button>
                </div>
            </form>
            <SyTishi :leixing="danjuTishi.leixing" :wenben="danjuTishi.wenben" />
        </div>

        <div class="sy-kuai">
            <div class="sy-kuai-tou">
                <h2>最近上链单据</h2>
                <button class="sy-btn sy-btn-qing" @click="jiazaiZuijin">刷新</button>
            </div>
            <div v-if="liebiaoJiazai" class="sy-kong">加载中</div>
            <div v-else-if="zuijinDanju.length === 0" class="sy-kong">还没有单据</div>
            <table v-else class="sy-biaoge">
                <thead>
                    <tr>
                        <th>单据</th>
                        <th>批次号</th>
                        <th>食材</th>
                        <th>数量</th>
                        <th>检验</th>
                        <th>上链区块</th>
                        <th>时间</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="xiang in zuijinDanju" :key="xiang.qukuaiHaoma">
                        <td>{{ xiang.danjuMingcheng }}</td>
                        <td class="sy-daima">{{ xiang.yewu.pici }}</td>
                        <td>{{ xiang.yewu.shangpinMingcheng || xiang.yewu.shangpinId || '-' }}</td>
                        <td>
                            <template v-if="xiang.yewu.shuliang !== null && xiang.yewu.shuliang !== undefined">
                                {{ xiang.yewu.shuliang }}{{ xiang.yewu.danwei || '' }}
                            </template>
                            <template v-else>-</template>
                        </td>
                        <td>{{ xiang.yewu.jianyanJieguo || '-' }}</td>
                        <td>#{{ xiang.qukuaiHaoma }}</td>
                        <td>{{ syGeshihuaShijian(xiang.qukuaiShijian) }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>
