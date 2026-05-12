package com.zhxy.alumni.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zhxy.common.core.Result;
import com.zhxy.alumni.entity.LotteryActivity;
import com.zhxy.alumni.entity.LotteryPrize;
import com.zhxy.alumni.entity.LotteryWinRecord;
import com.zhxy.alumni.mapper.LotteryActivityMapper;
import com.zhxy.alumni.mapper.LotteryPrizeMapper;
import com.zhxy.alumni.mapper.LotteryWinRecordMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/lottery")
@RequiredArgsConstructor
public class AdminLotteryController {

    private final LotteryActivityMapper activityMapper;
    private final LotteryPrizeMapper prizeMapper;
    private final LotteryWinRecordMapper winRecordMapper;

    @GetMapping("/activities")
    public Result<List<LotteryActivity>> listActivities() {
        return Result.ok(activityMapper.selectList(
            new LambdaQueryWrapper<LotteryActivity>().orderByDesc(LotteryActivity::getCreateTime)));
    }

    @PostMapping("/activities")
    public Result<?> createActivity(@RequestBody LotteryActivity activity) {
        activityMapper.insert(activity);
        return Result.ok(activity);
    }

    @PutMapping("/activities/{id}")
    public Result<?> updateActivity(@PathVariable Long id, @RequestBody LotteryActivity activity) {
        activity.setId(id);
        activityMapper.updateById(activity);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/activities/{id}")
    public Result<?> deleteActivity(@PathVariable Long id) {
        activityMapper.deleteById(id);
        return Result.ok("删除成功");
    }

    @GetMapping("/prizes")
    public Result<List<LotteryPrize>> listPrizes(@RequestParam Long activityId) {
        return Result.ok(prizeMapper.selectList(
            new LambdaQueryWrapper<LotteryPrize>().eq(LotteryPrize::getActivityId, activityId).orderByAsc(LotteryPrize::getSort)));
    }

    @PostMapping("/prizes")
    public Result<?> createPrize(@RequestBody LotteryPrize prize) {
        prizeMapper.insert(prize);
        return Result.ok(prize);
    }

    @PutMapping("/prizes/{id}")
    public Result<?> updatePrize(@PathVariable Long id, @RequestBody LotteryPrize prize) {
        prize.setId(id);
        prizeMapper.updateById(prize);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/prizes/{id}")
    public Result<?> deletePrize(@PathVariable Long id) {
        prizeMapper.deleteById(id);
        return Result.ok("删除成功");
    }

    @GetMapping("/win-records")
    public Result<List<LotteryWinRecord>> listWinRecords(@RequestParam(required = false) Long activityId) {
        LambdaQueryWrapper<LotteryWinRecord> qw = new LambdaQueryWrapper<>();
        if (activityId != null) qw.eq(LotteryWinRecord::getActivityId, activityId);
        qw.orderByDesc(LotteryWinRecord::getCreateTime);
        return Result.ok(winRecordMapper.selectList(qw));
    }
}
