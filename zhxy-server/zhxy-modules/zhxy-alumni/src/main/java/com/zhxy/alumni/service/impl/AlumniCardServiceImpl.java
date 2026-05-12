package com.zhxy.alumni.service.impl;

import cn.hutool.poi.excel.ExcelUtil;
import cn.hutool.poi.excel.ExcelWriter;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlumniCard;
import com.zhxy.alumni.mapper.AlumniCardMapper;
import com.zhxy.alumni.service.AlumniCardService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.List;

@Service
public class AlumniCardServiceImpl extends ServiceImpl<AlumniCardMapper, AlumniCard> implements AlumniCardService {

    @Override
    public void exportExcel(HttpServletResponse response) {
        List<AlumniCard> list = this.list();
        ExcelWriter writer = ExcelUtil.getWriter(true);
        writer.addHeaderAlias("cardNo", "卡号");
        writer.addHeaderAlias("cardStatus", "状态");
        writer.addHeaderAlias("applyTime", "申请时间");
        writer.write(list, true);
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8");
        response.setHeader("Content-Disposition", "attachment;filename=alumni_cards.xlsx");
        try {
            writer.flush(response.getOutputStream(), true);
        } catch (IOException e) {
            throw new RuntimeException("导出失败");
        }
        writer.close();
    }
}
