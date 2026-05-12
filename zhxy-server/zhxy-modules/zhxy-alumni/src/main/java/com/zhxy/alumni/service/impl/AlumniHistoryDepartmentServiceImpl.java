package com.zhxy.alumni.service.impl;

import cn.hutool.poi.excel.ExcelReader;
import cn.hutool.poi.excel.ExcelUtil;
import cn.hutool.poi.excel.ExcelWriter;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlumniHistoryDepartment;
import com.zhxy.alumni.mapper.AlumniHistoryDepartmentMapper;
import com.zhxy.alumni.service.AlumniHistoryDepartmentService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class AlumniHistoryDepartmentServiceImpl extends ServiceImpl<AlumniHistoryDepartmentMapper, AlumniHistoryDepartment> implements AlumniHistoryDepartmentService {

    @Override
    public AlumniHistoryDepartment findByYearAndName(Integer year, String name) {
        return this.lambdaQuery()
                .le(AlumniHistoryDepartment::getStartYear, year)
                .ge(AlumniHistoryDepartment::getEndYear, year)
                .eq(AlumniHistoryDepartment::getDepartmentName, name)
                .one();
    }

    @Override
    public void importExcel(MultipartFile file) {
        try {
            ExcelReader reader = ExcelUtil.getReader(file.getInputStream(), 0);
            reader.addHeaderAlias("院系名称", "departmentName");
            reader.addHeaderAlias("起始年", "startYear");
            reader.addHeaderAlias("结束年", "endYear");
            reader.addHeaderAlias("包含专业", "majors");
            List<AlumniHistoryDepartment> list = reader.readAll(AlumniHistoryDepartment.class);
            this.saveBatch(list);
        } catch (IOException e) {
            throw new RuntimeException("导入失败: " + e.getMessage());
        }
    }

    @Override
    public void exportExcel(HttpServletResponse response) {
        List<AlumniHistoryDepartment> list = this.list();
        ExcelWriter writer = ExcelUtil.getWriter(true);
        writer.addHeaderAlias("departmentName", "院系名称");
        writer.addHeaderAlias("startYear", "起始年");
        writer.addHeaderAlias("endYear", "结束年");
        writer.addHeaderAlias("majors", "包含专业");
        writer.write(list, true);
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8");
        response.setHeader("Content-Disposition", "attachment;filename=history_department.xlsx");
        try {
            writer.flush(response.getOutputStream(), true);
        } catch (IOException e) {
            throw new RuntimeException("导出失败");
        }
        writer.close();
    }
}
