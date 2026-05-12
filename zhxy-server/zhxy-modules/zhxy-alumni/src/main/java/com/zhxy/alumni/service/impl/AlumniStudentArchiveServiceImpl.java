package com.zhxy.alumni.service.impl;

import cn.hutool.core.util.StrUtil;
import cn.hutool.poi.excel.ExcelReader;
import cn.hutool.poi.excel.ExcelUtil;
import cn.hutool.poi.excel.ExcelWriter;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlumniHistoryDepartment;
import com.zhxy.alumni.entity.AlumniStudentArchive;
import com.zhxy.alumni.mapper.AlumniStudentArchiveMapper;
import com.zhxy.alumni.service.AlumniHistoryDepartmentService;
import com.zhxy.alumni.service.AlumniStudentArchiveService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AlumniStudentArchiveServiceImpl extends ServiceImpl<AlumniStudentArchiveMapper, AlumniStudentArchive> implements AlumniStudentArchiveService {

    private final AlumniHistoryDepartmentService historyDepartmentService;

    @Override
    @Transactional
    public void importExcel(MultipartFile file, String batch) {
        try {
            ExcelReader reader = ExcelUtil.getReader(file.getInputStream(), 0);
            reader.addHeaderAlias("学号", "studentNo");
            reader.addHeaderAlias("姓名", "realName");
            reader.addHeaderAlias("性别", "gender");
            reader.addHeaderAlias("身份证号", "idCard");
            reader.addHeaderAlias("入学年", "enrollmentYear");
            reader.addHeaderAlias("毕业年", "graduationYear");
            reader.addHeaderAlias("学院", "college");
            reader.addHeaderAlias("专业", "major");
            reader.addHeaderAlias("班级", "className");
            reader.addHeaderAlias("学历层次", "educationLevel");
            reader.addHeaderAlias("辅导员", "counselor");
            reader.addHeaderAlias("联系电话", "phone");

            List<AlumniStudentArchive> list = reader.readAll(AlumniStudentArchive.class);
            log.info("读取到 {} 条学生档案数据", list.size());
            for (AlumniStudentArchive a : list) {
                a.setImportBatch(batch);
                // 根据毕业年匹配历史院系
                if (a.getGraduationYear() != null && StrUtil.isNotBlank(a.getCollege())) {
                    AlumniHistoryDepartment dept = historyDepartmentService.findByYearAndName(a.getGraduationYear(), a.getCollege());
                    if (dept != null && a.getMajor() == null) {
                        a.setMajor(dept.getMajors()); // 关联专业信息
                    }
                }
            }
            this.baseMapper.batchInsert(list);
            log.info("成功导入 {} 条学生档案", list.size());
        } catch (IOException e) {
            log.error("导入失败 - 文件读取异常", e);
            throw new RuntimeException("导入失败: " + e.getMessage());
        } catch (Exception e) {
            log.error("导入失败 - 数据处理异常", e);
            throw new RuntimeException("导入失败: " + e.getMessage(), e);
        }
    }

    @Override
    public void exportExcel(HttpServletResponse response, List<Long> ids) {
        List<AlumniStudentArchive> list;
        if (ids != null && !ids.isEmpty()) {
            list = this.listByIds(ids);
        } else {
            list = this.list();
        }
        ExcelWriter writer = ExcelUtil.getWriter(true);
        writer.addHeaderAlias("studentNo", "学号");
        writer.addHeaderAlias("realName", "姓名");
        writer.addHeaderAlias("gender", "性别");
        writer.addHeaderAlias("enrollmentYear", "入学年");
        writer.addHeaderAlias("graduationYear", "毕业年");
        writer.addHeaderAlias("college", "学院");
        writer.addHeaderAlias("major", "专业");
        writer.addHeaderAlias("className", "班级");
        writer.addHeaderAlias("educationLevel", "学历层次");
        writer.addHeaderAlias("counselor", "辅导员");
        writer.addHeaderAlias("phone", "联系电话");
        writer.write(list, true);

        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8");
        String fileName = URLEncoder.encode("学生档案_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")), StandardCharsets.UTF_8).replace("+", "%20");
        response.setHeader("Content-Disposition", "attachment;filename=" + fileName + ".xlsx");
        try {
            writer.flush(response.getOutputStream(), true);
        } catch (IOException e) {
            throw new RuntimeException("导出失败: " + e.getMessage());
        }
        writer.close();
    }

    @Override
    @Transactional
    public int mergeDuplicates(List<Long> keepId, List<Long> mergeIds) {
        // 删除被合并的重复记录
        return this.baseMapper.deleteBatchIds(mergeIds);
    }

    @Override
    public List<Long> findDuplicates() {
        // 按姓名+身份证号+学号找重复
        List<AlumniStudentArchive> all = this.list();
        Map<String, List<Long>> groupMap = new HashMap<>();
        for (AlumniStudentArchive a : all) {
            String key = (a.getRealName() + "_" + StrUtil.nullToEmpty(a.getIdCard()) + "_" + StrUtil.nullToEmpty(a.getStudentNo())).trim();
            groupMap.computeIfAbsent(key, k -> new ArrayList<>()).add(a.getId());
        }
        return groupMap.values().stream()
                .filter(list -> list.size() > 1)
                .flatMap(List::stream)
                .collect(Collectors.toList());
    }
}
