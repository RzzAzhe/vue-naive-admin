<template>
  <AppPage>
    <n-card title="我的假期" class="mb-12">
      <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
        <n-statistic-card
          title="年假"
          :value="leaveBalance.annual"
          suffix="天"
          class="cursor-pointer"
        >
          <template #prefix>
            <n-icon :component="Calendar" class="text-primary" />
          </template>
        </n-statistic-card>

        <n-statistic-card
          title="病假"
          :value="leaveBalance.sick"
          suffix="天"
          class="cursor-pointer"
        >
          <template #prefix>
            <n-icon :component="Heart" class="text-red-500" />
          </template>
        </n-statistic-card>

        <n-statistic-card
          title="事假"
          :value="leaveBalance.personal"
          suffix="天"
          class="cursor-pointer"
        >
          <template #prefix>
            <n-icon :component="Briefcase" class="text-blue-500" />
          </template>
        </n-statistic-card>
      </div>
    </n-card>

    <n-card title="假期说明">
      <n-alert type="info" :bordered="false">
        <template #icon>
          <n-icon :component="Info" />
        </template>
        <ul class="list-disc pl-6">
          <li class="mb-2">
            <span class="font-semibold">年假：</span>
            每年10天，可用于个人休假、旅行等
          </li>
          <li class="mb-2">
            <span class="font-semibold">病假：</span>
            每年5天，需提供医院证明
          </li>
          <li class="mb-2">
            <span class="font-semibold">事假：</span>
            每年3天，用于处理个人紧急事务
          </li>
          <li>
            <span class="font-semibold">注意：</span>
            假期会随着请假审批通过后自动扣除，请合理安排您的假期
          </li>
        </ul>
      </n-alert>
    </n-card>

    <n-card title="假期使用统计" class="mt-12">
      <div class="h-80">
        <VChart :option="chartOption" autoresize />
      </div>
    </n-card>
  </AppPage>
</template>

<script setup>
import { Briefcase, Calendar, Heart, Info } from '@vicons/feather'
import { PieChart } from 'echarts/charts'
import { LegendComponent, TooltipComponent } from 'echarts/components'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { useAttendanceStore } from '@/store'

const attendanceStore = useAttendanceStore()

echarts.use([
  TooltipComponent,
  LegendComponent,
  PieChart,
  CanvasRenderer,
])

const leaveBalance = computed(() => attendanceStore.leaveBalance)

const chartOption = computed(() => {
  const balance = leaveBalance.value
  const usedAnnual = 10 - balance.annual
  const usedSick = 5 - balance.sick
  const usedPersonal = 3 - balance.personal

  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}天 ({d}%)',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center',
    },
    series: [
      {
        name: '年假',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['30%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: [
          { value: balance.annual, name: '剩余年假', itemStyle: { color: '#316C72' } },
          { value: usedAnnual, name: '已使用年假', itemStyle: { color: '#ddd' } },
        ],
      },
      {
        name: '病假',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['70%', '30%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: [
          { value: balance.sick, name: '剩余病假', itemStyle: { color: '#ef4444' } },
          { value: usedSick, name: '已使用病假', itemStyle: { color: '#ddd' } },
        ],
      },
      {
        name: '事假',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['70%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: [
          { value: balance.personal, name: '剩余事假', itemStyle: { color: '#3b82f6' } },
          { value: usedPersonal, name: '已使用事假', itemStyle: { color: '#ddd' } },
        ],
      },
    ],
  }
})
</script>
